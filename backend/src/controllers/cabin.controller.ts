import express from 'express'
import { ServerResponse } from '../../../shared/types/server-response'
import CabinModel from '../models/cabin'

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

}
