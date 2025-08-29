import express from 'express'
import UserModel from '../models/user'
import { User } from '../../../shared/models/user'
import { ServerResponse } from '../../../shared/types/server-response'

export class UserController {

    getTotalOwners = async (req: express.Request, res: express.Response<ServerResponse<number>>) => {
        try {
            const total = await UserModel.countDocuments({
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
                    const { password, ...userWithoutPassword } = user
                    
                    return res.json({
                        payload: userWithoutPassword,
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
