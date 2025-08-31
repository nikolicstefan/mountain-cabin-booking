import express from 'express'
import { body, validationResult } from 'express-validator'
import mongoose, { Mongoose } from 'mongoose'
import multer from 'multer'
import path from 'path'
import { mkdir, unlink } from 'fs/promises'
import CabinModel from '../models/cabin'
import ReservationModel from '../models/reservation'
import { Cabin } from '../../../shared/models/cabin'
import { Review } from '../../../shared/models/reservation'
import { ServerResponse } from '../../../shared/types/server-response'

const uploadsDir = path.join(process.cwd(), "uploads/cabins")

const storage = multer.diskStorage({
    destination: async (req, file, cb) => {
        try {
            let ownerId = req.session.user?._id
            if (!ownerId) {
                return cb(new Error("Owner not logged in."), "")
            }
            const dir = path.join(uploadsDir, ownerId)
            await mkdir(dir, {
                recursive: true
            })
            cb(null, dir)
        } catch (err) {
            cb(err as any, "")
        }
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname)
        const filename = `IMG-${Date.now()}${extension}`
        cb(null, filename)
    }
})

const multerInstance = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowedMimeTypes = ["image/jpeg", "image/png"]
        if (allowedMimeTypes.includes(file.mimetype)) {
            return cb(null, true)
        } else {
            return cb(null, false)
        }
    }
})

export class CabinController {

    getTotalCabins = async (req: express.Request, res: express.Response<ServerResponse<number>>) => {
        try {
            const total = await CabinModel.countDocuments()
            return res.json({
                payload: total,
                success: true
            })
        } catch (err) {
            console.error(err)
            return res.json({
                message: "Internal server error.",
                success: false
            })
        }
    }

    getAllCabins = async (req: express.Request, res: express.Response<ServerResponse<Cabin[]>>) => {
        try {
            const cabins = await CabinModel.aggregate([{
                $lookup: {
                    from: "reservations",
                    localField: "_id",
                    foreignField: "cabin",
                    as: "reservations"
                }
            }, {
                $addFields: {
                    avgRating: {
                        $avg: "$reservations.review.rating"
                    }
                }
            }, {
                $project: {
                    _id: 1,
                    name: 1,
                    location: 1,
                    avgRating: 1
                }
            }])
            return res.json({
                payload: cabins,
                success: true
            })
        } catch (err) {
            console.error(err)
            return res.json({
                message: "Internal server error.",
                success: false
            })
        }
    }

    getOwnerCabins = async (req: express.Request, res: express.Response<ServerResponse<Cabin[]>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "owner") {
                return res.json({
                    message: "User is not an owner.",
                    success: false
                })
            }
            try {
                const cabins = await CabinModel.aggregate([{
                    $match: {
                        owner: new mongoose.Types.ObjectId(currentUser._id)
                    }
                }, {
                    $lookup: {
                        from: "reservations",
                        localField: "_id",
                        foreignField: "cabin",
                        as: "reservations"
                    }
                }, {
                    $addFields: {
                        avgRating: {
                            $avg: "$reservations.review.rating"
                        }
                    }
                }, {
                    $project: {
                        _id: 1,
                        name: 1,
                        location: 1,
                        avgRating: 1
                    }
                }])
                return res.json({
                    payload: cabins,
                    success: true
                })
            } catch (err) {
                console.error(err)
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        } else {
            return res.json({
                message: "Not logged in.",
                success: false
            })
        }
    }

    getAdminCabins = async (req: express.Request, res: express.Response<ServerResponse<Cabin[]>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "admin") {
                return res.json({
                    message: "User is not an admin.",
                    success: false
                })
            }
            try {
                const cabins = await CabinModel.aggregate([{
                    $lookup: {
                        from: "reservations",
                        localField: "_id",
                        foreignField: "cabin",
                        as: "reservations"
                    }
                }, {
                    $addFields: {
                        reservations: {
                            $sortArray: {
                                input: "$reservations",
                                sortBy: {
                                    createdAt: -1
                                }
                            }
                        }
                    }
                }, {
                    $addFields: {
                        lastThreeRatedReservations: {
                            $slice: [{
                                $filter: {
                                    input: "$reservations",
                                    as: "reservation",
                                    cond: {
                                        $gt: ["$$reservation.review.rating", 0]
                                    }
                                }
                            }, 3]
                        }
                    }
                }, {
                    $addFields: {
                        isPoorlyRated: {
                            $cond: [{
                                $eq: [{
                                    $size: "$lastThreeRatedReservations"
                                }, 3]
                            }, {
                                $reduce: {
                                    input: "$lastThreeRatedReservations",
                                    initialValue: true,
                                    in: {
                                        $and: ["$$value", {
                                            $lt: ["$$this.review.rating", 2]
                                        }]
                                    }
                                }
                            }, false]
                        }
                    }
                }, {
                    $lookup: {
                        from: "users",
                        localField: "owner",
                        foreignField: "_id",
                        as: "ownerUser"
                    }
                }, {
                    $addFields: {
                        ownerUsername: {
                            $arrayElemAt: ["$ownerUser.username", 0]
                        }
                    }
                }, {
                    $project: {
                        _id: 1,
                        status: 1,
                        name: 1,
                        location: 1,
                        blockedUntil: 1,
                        isPoorlyRated: 1,
                        ownerUsername: 1
                    }
                }])
                return res.json({
                    payload: cabins,
                    success: true
                })
            } catch (err) {
                console.error(err)
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        } else {
            return res.json({
                message: "Not logged in.",
                success: false
            })
        }
    }

    getCabin = async (req: express.Request, res: express.Response) => {
        const currentUser = req.session.user
        if (currentUser) {
            const { cabinId } = req.params
            try {
                const cabin = await CabinModel.findById(cabinId).lean()
                if (cabin) {
                    return res.json({
                        payload: cabin,
                        success: true
                    })
                } else {
                    return res.json({
                        message: "Cabin not found.",
                        success: false
                    })
                }
            } catch (err) {
                console.error(err)
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        } else {
            return res.json({
                message: "Not logged in.",
                success: false
            })
        }
    }

    getCabinReviews = async (req: express.Request, res: express.Response<ServerResponse<Review[]>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            const { cabinId } = req.params
            try {
                const reviews = await ReservationModel.aggregate([{
                    $match: {
                        cabin: new mongoose.Types.ObjectId(cabinId),
                        "review.rating": {
                            $exists: true,
                            $ne: null
                        },
                        "review.comment": {
                            $exists: true,
                            $ne: null
                        }
                    }
                }, {
                    $lookup: {
                        from: "users",
                        localField: "tourist",
                        foreignField: "_id",
                        as: "user"
                    }
                }, {
                    $project: {
                        rating: "$review.rating",
                        comment: "$review.comment",
                        touristUsername: {
                            $arrayElemAt: ["$user.username", 0]
                        }
                    }
                }])
                return res.json({
                    payload: reviews,
                    success: true
                })
            } catch (err) {
                console.error(err)
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        } else {
            return res.json({
                message: "Not logged in.",
                success: false
            })
        }
    }

    multipartFormDataParser = (req: express.Request, res: express.Response<ServerResponse<null>>, next: express.NextFunction) => {
        multerInstance.array("images", 10)(req, res, async (err) => {
            if (err) {
                console.error(err)
                if (req.files && (req.files as Express.Multer.File[]).length) {
                    for (const file of req.files as Express.Multer.File[]) {
                        await unlink(file.path).catch(() => {})
                    }
                }
                req.body.multerError = "Files upload error."
            } else if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
                req.body.multerError = "No files uploaded."
            }
            try {
                req.body.cabin = JSON.parse(req.body.cabin)
                next()
            } catch (err) {
                console.error(err)
                if (req.files && (req.files as Express.Multer.File[]).length) {
                    for (const file of req.files as Express.Multer.File[]) {
                        await unlink(file.path).catch(() => {})
                    }
                }
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        })
    }

    addUpdateCabinValidators = [
        body("cabin.name").notEmpty().withMessage("Name is required."),

        body("cabin.phone").optional({
            checkFalsy: true
        })
        .isMobilePhone("sr-RS", {
            strictMode: false
        }).withMessage("Contact phone number must be valid for Serbia."),
        
        body("cabin.coordinates.latitude").optional({
            nullable: true
        })
        .isFloat({
            min: -90,
            max: 90
        }).withMessage("Latitude must be between -90 and 90 degrees."),
        
        body("cabin.coordinates.longitude").optional({
            nullable: true
        })
        .isFloat({
            min: -180,
            max: 180
        }).withMessage("Longitude must be between -180 and 180 degrees.")
    ]

    addCabinHandler = async (req: express.Request, res: express.Response<ServerResponse<string[]>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "owner") {
                return res.json({
                    message: "User is not an owner.",
                    success: false
                })
            }

            let newCabin: Cabin = { ...req.body.cabin }
            let errors: string[] = []

            const validationErrors = validationResult(req)
            if (!validationErrors.isEmpty()) {
                errors = validationErrors.array().map(error => error.msg)
            }

            if (req.body.multerError && newCabin.images[0] === "selected") {
                errors.push(req.body.multerError)
            }

            if (errors.length > 0) {
                return res.json({
                    payload: errors,
                    message: "Adding new cabin unsuccessful.",
                    success: false
                })
            }

            try {
                newCabin.owner = currentUser._id
                newCabin.status = "available"

                if (req.files && req.files.length && newCabin.images[0] === "selected") {
                    newCabin.images.pop()
                    for (const file of req.files as Express.Multer.File[]) {
                        newCabin.images.push(file.filename)
                    }
                }
                
                delete newCabin._id

                await new CabinModel(newCabin).save()

                return res.json({
                    message: "New cabin added successfully.",
                    success: true
                })
            } catch (err) {
                console.error(err)
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        } else {
            return res.json({
                message: "Not logged in.",
                success: false
            })
        }
    }

    addCabin = [this.multipartFormDataParser, this.addUpdateCabinValidators, this.addCabinHandler]

    updateCabinHandler = async (req: express.Request, res: express.Response<ServerResponse<string[]>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "owner") {
                return res.json({
                    message: "User is not an owner.",
                    success: false
                })
            }

            const { cabinId } = req.params
            let newCabin: Cabin = { ...req.body.cabin }
            let errors: string[] = []

            const validationErrors = validationResult(req)
            if (!validationErrors.isEmpty()) {
                errors = validationErrors.array().map(error => error.msg)
            }

            if (req.body.multerError && newCabin.images[0] === "selected") {
                errors.push(req.body.multerError)
            }

            if (errors.length > 0) {
                return res.json({
                    payload: errors,
                    message: "Cabin update unsuccessful.",
                    success: false
                })
            }

            try {
                const cabin = await CabinModel.findById(cabinId)

                if (cabin) {
                    if (cabin.owner?.toString() !== currentUser._id) {
                        return res.json({
                            message: "Not owner of this cabin.",
                            success: false
                        })
                    }

                    if (req.files && req.files.length && newCabin.images[0] === "selected") {
                        for (const image of cabin.images) {
                            await unlink(path.join(uploadsDir, currentUser._id, image))
                        }

                        newCabin.images.pop()

                        for (const file of req.files as Express.Multer.File[]) {
                            newCabin.images.push(file.filename)
                        }
                    } else {
                        newCabin.images = cabin.images
                    }
                
                    delete newCabin._id
                    delete newCabin.owner

                    Object.assign(cabin, newCabin)
                    await cabin.save()

                    return res.json({
                        message: "Cabin update successful.",
                        success: true
                    })
                } else {
                    return res.json({
                        message: "Cabin not found.",
                        success: true
                    })
                }
            } catch (err) {
                console.error(err)
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        } else {
            return res.json({
                message: "Not logged in.",
                success: false
            })
        }
    }

    updateCabin = [this.multipartFormDataParser, this.addUpdateCabinValidators, this.updateCabinHandler]

    deleteCabin = async (req: express.Request, res: express.Response<ServerResponse<null>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "owner") {
                return res.json({
                    message: "User is not an owner.",
                    success: false
                })
            }

            const { cabinId } = req.params

            try {
                const cabin = await CabinModel.findById(cabinId)

                if (cabin) {
                    if (cabin.owner?.toString() !== currentUser._id) {
                        return res.json({
                            message: "Not owner of this cabin.",
                            success: false
                        })
                    }

                    for (const image of cabin.images) {
                        await unlink(path.join(uploadsDir, currentUser._id, image))
                    }

                    const deleted = await cabin.deleteOne()

                    if (deleted) {
                        return res.json({
                            message: "Cabin deleted successfully.",
                            success: true
                        })
                    } else {
                        return res.json({
                            message: "Cabin not found.",
                            success: false
                        })
                    }
                } else {
                    return res.json({
                        message: "Cabin not found.",
                        success: false
                    })
                }
            } catch (err) {
                console.error(err)
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        } else {
            return res.json({
                message: "Not logged in.",
                success: false
            })
        }
    }

    blockCabin = async (req: express.Request, res: express.Response<ServerResponse<null>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "admin") {
                return res.json({
                    message: "User is not an admin.",
                    success: false
                })
            }

            const { cabinId } = req.params

            try {
                const cabin = await CabinModel.findById(cabinId)

                if (cabin) {
                    cabin.blockedUntil = new Date(Date.now() + 48 * 60 * 60 * 1000)
                    cabin.status = "blocked"

                    await cabin.save()
                    return res.json({
                        message: "Cabin blocked successfully.",
                        success: true
                    })
                } else {
                    return res.json({
                        message: "Cabin not found.",
                        success: false
                    })
                }
            } catch (err) {
                console.error(err)
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        } else {
            return res.json({
                message: "Not logged in.",
                success: false
            })
        }
    }

}
