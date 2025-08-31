import express from 'express'
import UserModel from '../models/user'
import { User } from '../../../shared/models/user'
import { ServerResponse } from '../../../shared/types/server-response'

export class UserController {

    getTotalOwners = async (req: express.Request, res: express.Response<ServerResponse<number>>) => {
        try {
            const total = await UserModel.countDocuments({
                status: "active",
                type: "owner"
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

    getTotalTourists = async (req: express.Request, res: express.Response<ServerResponse<number>>) => {
        try {
            const total = await UserModel.countDocuments({
                status: "active",
                type: "tourist"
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

    getUser = async (req: express.Request, res: express.Response) => {
        const currentUser = req.session.user
        if (currentUser) {
            try {
                const user = await UserModel.findById(currentUser._id).lean()
                if (user) {
                    const { password, ...filteredUser } = user
                    return res.json({
                        payload: filteredUser,
                        success: true
                    })
                } else {
                    return res.json({
                        message: "User not found.",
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

    getSelectedUser = async (req: express.Request, res: express.Response) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "admin") {
                return res.json({
                    message: "User is not an admin.",
                    success: false
                })
            }
            const { userId } = req.params
            try {
                const user = await UserModel.findById(userId).lean()
                if (user) {
                    const { password, ...filteredUser } = user
                    
                    return res.json({
                        payload: filteredUser,
                        success: true
                    })
                } else {
                    return res.json({
                        message: "User not found.",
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

    getAllRegisteredUsers = async (req: express.Request, res: express.Response) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "admin") {
                return res.json({
                    message: "User is not an admin.",
                    success: false
                })
            }
            try {
                const users = await UserModel.find({
                    status: {
                        $in: ["active", "deactivated"]
                    },
                    type: {
                        $in: ["owner", "tourist"]
                    }
                }, {
                    _id: 1,
                    status: 1,
                    type: 1,
                    username: 1,
                    createdAt: 1
                }).sort({
                    username: 1
                }).lean()
                return res.json({
                    payload: users,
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

    getAllPendingUsers = async (req: express.Request, res: express.Response) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "admin") {
                return res.json({
                    message: "User is not an admin.",
                    success: false
                })
            }
            try {
                const users = await UserModel.find({
                    status: "pending",
                    type: {
                        $in: ["owner", "tourist"]
                    }
                }, {
                    _id: 1,
                    status: 1,
                    type: 1,
                    username: 1,
                    createdAt: 1
                }).sort({
                    createdAt: 1
                }).lean()
                return res.json({
                    payload: users,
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

    activateUser = async (req: express.Request, res: express.Response<ServerResponse<null>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "admin") {
                return res.json({
                    message: "User is not an admin.",
                    success: false
                })
            }

            const { userId } = req.params

            try {
                const user = await UserModel.findById(userId)

                if (user) {
                    user.status = "active"
                    
                    await user.save()

                    return res.json({
                        message: "User activated.",
                        success: true
                    })
                } else {
                    return res.json({
                        message: "User not found.",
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

    deactivateUser = async (req: express.Request, res: express.Response<ServerResponse<null>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "admin") {
                return res.json({
                    message: "User is not an admin.",
                    success: false
                })
            }

            const { userId } = req.params

            try {
                const user = await UserModel.findById(userId)

                if (user) {
                    user.status = "deactivated"
                    
                    await user.save()

                    return res.json({
                        message: "User deactivated.",
                        success: true
                    })
                } else {
                    return res.json({
                        message: "User not found.",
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
