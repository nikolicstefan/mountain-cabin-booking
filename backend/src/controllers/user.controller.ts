import express from 'express'
import { ServerResponse } from '../../../shared/types/server-response'
import UserModel from '../models/user'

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

}
