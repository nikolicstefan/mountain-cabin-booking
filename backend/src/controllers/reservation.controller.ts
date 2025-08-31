import express from 'express'
import { body, CustomValidator, validationResult } from 'express-validator'
import mongoose from 'mongoose'
import ReservationModel from '../models/reservation'
import CabinModel from '../models/cabin'
import { ServerResponse } from '../../../shared/types/server-response'
import { TouristReservations } from '../../../shared/types/tourist-reservations'
import { Reservation } from '../../../shared/models/reservation'
import { CalendarReservation } from '../../../shared/types/calendar-reservation'

const startDateInFuture: CustomValidator = (value) => {
    const startDate = new Date(value)
    const now = new Date()
    if (startDate <= now) {
        throw new Error("Start date must be in the future.")
    }
    return true
}

const startDateCheckIn: CustomValidator = (value) => {
    const startDate = new Date(value)
    const hours = startDate.getHours()
    if (hours < 14) {
        throw new Error("Check-in can be from 2 pm onwards.")
    }
    return true
}

const endDateCheckOut: CustomValidator = (value) => {
    const endDate = new Date(value)
    const hours = endDate.getHours()
    if (hours >= 10) {
        throw new Error("Check-out must be before 10 am.")
    }
    return true
}

const startDateBeforeEndDate: CustomValidator = (value, { req }) => {
    const startDate = new Date(req.body.startDate)
    const endDate = new Date(value)
    if (startDate >= endDate) {
        throw new Error("Start date must be before end date.")
    }
    return true
}

export class ReservationController {

    getTotalReservationsInLastDays = async (req: express.Request, res: express.Response<ServerResponse<number>>) => {
        try {
            const { days } = req.query
            const millis = Number(days) * 24 * 60 * 60 * 1000
            const fromDate = new Date(Date.now() - millis)

            const total = await ReservationModel.countDocuments({
                createdAt: {
                    $gte: fromDate
                }
            })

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

    getOwnerPendingReservations = async (req: express.Request, res: express.Response<ServerResponse<Reservation[]>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "owner") {
                return res.json({
                    message: "User is not an owner.",
                    success: false
                })
            }
            try {
                const reservations = await ReservationModel.aggregate([{
                    $match: {
                        status: "pending"
                    }
                }, {
                    $lookup: {
                        from: "cabins",
                        localField: "cabin",
                        foreignField: "_id",
                        as: "cabin"
                    }
                }, {
                    $unwind: "$cabin"
                }, {
                    $match: {
                        "cabin.owner": new mongoose.Types.ObjectId(currentUser._id)
                    }
                }, {
                    $lookup: {
                        from: "users",
                        localField: "tourist",
                        foreignField: "_id",
                        as: "tourist"
                    }
                }, {
                    $unwind: "$tourist"
                }, {
                    $sort: {
                        createdAt: -1
                    }
                }, {
                    $addFields: {
                        cabinName: "$cabin.name",
                        touristUsername: "$tourist.username"
                    }
                }, {
                    $project: {
                        _id: 1,
                        startDate: 1,
                        endDate: 1,
                        adults: 1,
                        children: 1,
                        totalPrice: 1,
                        notes: 1,
                        cabinName: 1,
                        touristUsername: 1
                    }
                }])
                return res.json({
                    payload: reservations,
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

    getOwnerCalendarReservations = async (req: express.Request, res: express.Response<ServerResponse<CalendarReservation[]>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "owner") {
                return res.json({
                    message: "User is not an owner.",
                    success: false
                })
            }
            try {
                const reservations = await ReservationModel.aggregate([{
                    $lookup: {
                        from: "cabins",
                        localField: "cabin",
                        foreignField: "_id",
                        as: "cabin"
                    }
                }, {
                    $unwind: "$cabin"
                }, {
                    $match: {
                        "cabin.owner": new mongoose.Types.ObjectId(currentUser._id)
                    }
                }, {
                    $project: {
                        _id: 1,
                        title: {
                            $concat: ["$cabin.name", " - ", "$status"]
                        },
                        start: "$startDate",
                        end: "$endDate",
                        status: 1
                    }
                }])
                return res.json({
                    payload: reservations,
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

    getTouristReservations = async (req: express.Request, res: express.Response<ServerResponse<TouristReservations>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "tourist") {
                return res.json({
                    message: "User is not a tourist.",
                    success: false
                })
            }

            try {
                const basePipeline = [{
                    $match: {
                        tourist: new mongoose.Types.ObjectId(currentUser._id)
                    }
                }, {
                    $lookup: {
                        from: "cabins",
                        localField: "cabin",
                        foreignField: "_id",
                        as: "cabin"
                    }
                }, {
                    $unwind: "$cabin"
                }, {
                    $project: {
                        _id: 1,
                        status: 1,
                        startDate: 1,
                        endDate: 1,
                        review: 1,
                        cabinName: "$cabin.name",
                        cabinLocation: "$cabin.location"
                    }
                }]

                const currentReservations = await ReservationModel.aggregate([
                    ...basePipeline, {
                        $match: {
                            status: {
                                $in: ["pending", "confirmed", "rejected"]
                            },
                            endDate: {
                                $gt: new Date()
                            }
                        }
                    }, {
                        $sort: {
                            startDate: 1
                        }
                    }
                ])

                const archivedReservations = await ReservationModel.aggregate([
                    ...basePipeline, {
                        $match: {
                            status: "archived"
                        }
                    }, {
                        $sort: {
                            startDate: -1
                        }
                    }
                ])

                return res.json({
                    payload: { currentReservations, archivedReservations },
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

    checkReservationValidators = [
        body("cabin").notEmpty().withMessage("Cabin ID is required.")
        .isMongoId().withMessage("Cabin ID must be a valid MongoDB ObjectId."),

        body("startDate").notEmpty().withMessage("Start date is required.")
        .isISO8601().withMessage("Start date must be a valid date.")
        .custom(startDateInFuture)
        .custom(startDateCheckIn),

        body("endDate").notEmpty().withMessage("End date is required.")
        .isISO8601().withMessage("End date must be a valid date.")
        .custom(endDateCheckOut)
        .custom(startDateBeforeEndDate),

        body("adults").notEmpty().withMessage("Number of adults is required.")
        .isInt({
            min: 1
        }).withMessage("There must be at least 1 adult."),

        body("children").notEmpty().withMessage("Number of children is required.")
        .isInt({
            min: 0
        }).withMessage("Number of children must be a positive number.")
    ]

    checkReservationHandler = async (req: express.Request, res: express.Response<ServerResponse<string[]>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "tourist") {
                return res.json({
                    message: "User is not a tourist.",
                    success: false
                })
            }

            const newReservation: Reservation = {
                ...req.body,
                startDate: new Date(req.body.startDate),
                endDate: new Date(req.body.endDate)
            }
            let errors: string[] = []

            const validationErrors = validationResult(req)
            if (!validationErrors.isEmpty()) {
                errors = validationErrors.array().map(error => error.msg)
            }

            if (errors.length > 0) {
                return res.json({
                    payload: errors,
                    message: "Reservation check unsuccessful.",
                    success: false
                })
            }

            try {
                const cabin = await CabinModel.findById(newReservation.cabin)

                if (cabin) {
                    if (cabin.status === "blocked" && cabin.blockedUntil && newReservation.startDate <= cabin.blockedUntil) {
                        return res.json({
                            message: "Cabin is temporarily blocked.",
                            success: false
                        })
                    }

                    const overlappingReservations = await ReservationModel.findOne({
                        cabin: newReservation.cabin,
                        status: "confirmed",
                        $or: [{
                            startDate: {
                                $gte: newReservation.startDate,
                                $lte: newReservation.endDate
                            }
                        }, {
                            endDate: {
                                $gte: newReservation.startDate,
                                $lte: newReservation.endDate
                            }
                        }, {
                            startDate: {
                                $lte: newReservation.startDate
                            },
                            endDate: {
                                $gte: newReservation.endDate
                            }
                        }]
                    })

                    if (overlappingReservations) {
                        return res.json({
                            message: "Cabin is already reserved for selected days.",
                            success: false
                        })
                    }

                    const oneDay = 24 * 60 * 60 * 1000
                    let currentDate = newReservation.startDate
                    let totalPrice = 0

                    while (currentDate < newReservation.endDate) {
                        const month = currentDate.getMonth() + 1
                        const price = (month >= 5 && month <= 8)? cabin.price!.summer : cabin.price!.winter

                        if (price === null) {
                            return res.json({
                                message: "Cabin price is missing.",
                                success: false
                            })
                        }

                        totalPrice += price!
                        currentDate = new Date(currentDate.getTime() + oneDay)
                    }

                    return res.json({
                        payload: [totalPrice.toString()],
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

    checkReservation = [this.checkReservationValidators, this.checkReservationHandler]

    addReservationValidators = [
        body("cabin").notEmpty().withMessage("Cabin ID is required.")
        .isMongoId().withMessage("Cabin ID must be a valid MongoDB ObjectId."),

        body("startDate").notEmpty().withMessage("Start date is required.")
        .isISO8601().withMessage("Start date must be a valid date.")
        .custom(startDateCheckIn),

        body("endDate").notEmpty().withMessage("End date is required.")
        .isISO8601().withMessage("End date must be a valid date.")
        .custom(endDateCheckOut)
        .custom(startDateBeforeEndDate),

        body("adults").notEmpty().withMessage("Number of adults is required.")
        .isInt({
            min: 1
        }).withMessage("There must be at least 1 adult."),

        body("children").notEmpty().withMessage("Number of children is required.")
        .isInt({
            min: 0
        }).withMessage("Number of children must be a positive number."),

        body("totalPrice").notEmpty().withMessage("Total price is required.")
        .isFloat({
            min: 0
        }).withMessage("Total price must be a positive number."),

        body("creditCard").notEmpty().withMessage("Credit card number is required.")
        .matches(/^(300|301|302|303)\d{12}$|^(36|38)\d{13}$|^(51|52|53|54|55)\d{14}$|^(4539|4556|4916|4532|4929|4485|4716)\d{12}$/)
        .withMessage("Credit card number must be valid."),

        body("notes").optional()
        .isLength({
            max: 500
        }).withMessage("Notes cannot exceed 500 characters.")
    ]

    addReservationHandler = async (req: express.Request, res: express.Response<ServerResponse<string[]>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "tourist") {
                return res.json({
                    message: "User is not a tourist.",
                    success: false
                })
            }

            const newReservation: Reservation = {
                ...req.body,
                startDate: new Date(req.body.startDate),
                endDate: new Date(req.body.endDate)
            }
            let errors: string[] = []

            const validationErrors = validationResult(req)
            if (!validationErrors.isEmpty()) {
                errors = validationErrors.array().map(error => error.msg)
            }

            if (errors.length > 0) {
                return res.json({
                    payload: errors,
                    message: "Adding new reservation unsuccessful.",
                    success: false
                })
            }

            try {
                const cabin = await CabinModel.findById(newReservation.cabin)

                if (!cabin) {
                    return res.json({
                        message: "Cabin not found.",
                        success: false
                    })
                }

                newReservation.tourist = currentUser._id
                newReservation.status = "pending"
                delete newReservation._id

                await new ReservationModel(newReservation).save()

                return res.json({
                    message: "Reservation is pending approval.",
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

    addReservation = [this.addReservationValidators, this.addReservationHandler]

    confirmPendingReservation = async (req: express.Request, res: express.Response<ServerResponse<null>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "owner") {
                return res.json({
                    message: "User is not an owner.",
                    success: false
                })
            }

            const { reservationId } = req.params

            try {
                const reservation = await ReservationModel.findById(reservationId)

                if (reservation) {
                    const cabin = await CabinModel.findById(reservation.cabin)

                    if (cabin) {
                        if (cabin.owner!.toString() !== currentUser._id) {
                            return res.json({
                                message: "Not owner of this cabin.",
                                success: false
                            })
                        }

                        const overlappingReservations = await ReservationModel.findOne({
                            cabin: reservation.cabin,
                            status: "confirmed",
                            $or: [{
                                startDate: {
                                    $gte: reservation.startDate,
                                    $lte: reservation.endDate
                                }
                            }, {
                                endDate: {
                                    $gte: reservation.startDate,
                                    $lte: reservation.endDate
                                }
                            }, {
                                startDate: {
                                    $lte: reservation.startDate
                                },
                                endDate: {
                                    $gte: reservation.endDate
                                }
                            }]
                        })

                        if (overlappingReservations) {
                            return res.json({
                                message: "Cabin is already reserved for selected days.",
                                success: false
                            })
                        }

                        reservation.status = "confirmed"
                        
                        await reservation.save()

                        return res.json({
                            message: "Reservation confirmed.",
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
                        message: "Reservation not found.",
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

    rejectPendingReservation = async (req: express.Request, res: express.Response<ServerResponse<null>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "owner") {
                return res.json({
                    message: "User is not an owner.",
                    success: false
                })
            }

            const { reservationId } = req.params
            const { rejectionReason } = req.body

            try {
                const reservation = await ReservationModel.findById(reservationId)

                if (reservation) {
                    const cabin = await CabinModel.findById(reservation.cabin)

                    if (cabin) {
                        if (cabin.owner!.toString() !== currentUser._id) {
                            return res.json({
                                message: "Not owner of this cabin.",
                                success: false
                            })
                        }

                        reservation.status = "rejected"
                        reservation.rejectionReason = rejectionReason
                        
                        await reservation.save()

                        return res.json({
                            message: "Reservation rejected.",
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
                        message: "Reservation not found.",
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

    cancelReservation = async (req: express.Request, res: express.Response<ServerResponse<null>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "tourist") {
                return res.json({
                    message: "User is not an tourist.",
                    success: false
                })
            }

            const { reservationId } = req.params

            try {
                const reservation = await ReservationModel.findById(reservationId)

                if (reservation) {
                    if (reservation.tourist!.toString() !== currentUser._id) {
                        return res.json({
                            message: "Not valid tourist.",
                            success: false
                        })
                    }

                    const startDate = new Date(reservation.startDate!)
                    const now = new Date()
                    const diff = startDate.getTime() - now.getTime()
                    const oneDay = 1 * 24 * 60 * 60 * 1000

                    if (diff < oneDay) {
                        return res.json({
                            message: "Less than 1 day before start date.",
                            success: false
                        })
                    }

                    reservation.status = "rejected"
                    
                    await reservation.save()

                    return res.json({
                        message: "Reservation cancelled successfully.",
                        success: true
                    })
                } else {
                    return res.json({
                        message: "Reservation not found.",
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

    addReviewValidators = [
        body("rating").notEmpty().withMessage("Rating is required.")
        .isInt({
            min: 1,
            max: 5
        }).withMessage("Rating must be between 1 and 5."),

        body("comment").optional()
        .isString().withMessage("Comment must be a string.")
    ]

    addReviewHandler = async (req: express.Request, res: express.Response<ServerResponse<string[]>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "tourist") {
                return res.json({
                    message: "User is not a tourist.",
                    success: false
                })
            }

            const { reservationId } = req.params
            const { rating, comment } = req.body
            let errors: string[] = []

            const validationErrors = validationResult(req)
            if (!validationErrors.isEmpty()) {
                errors = validationErrors.array().map(error => error.msg)
            }

            if (errors.length > 0) {
                return res.json({
                    payload: errors,
                    message: "Adding new reservation unsuccessful.",
                    success: false
                })
            }

            try {
                const reservation = await ReservationModel.findById(reservationId)

                if (reservation) {
                    if (reservation.status !== "archived") {
                        return res.json({
                            message: "Can only review finished reservations.",
                            success: false
                        })
                    }

                    if (reservation.review && (reservation.review.rating || reservation.review.comment)) {
                        return res.json({
                            message: "Review already added.",
                            success: false
                        })
                    }

                    reservation.review = { rating, comment }

                    await reservation.save()

                    return res.json({
                        message: "Review added successfully.",
                        success: true
                    })
                } else {
                    return res.json({
                        message: "Reservation not found.",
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

    addReview = [this.addReviewValidators, this.addReviewHandler]

}
