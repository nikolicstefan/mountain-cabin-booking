import express from 'express'
import ReservationModel from '../models/reservation'
import { ServerResponse } from '../../../shared/types/server-response'

export class ReservationController {

    getTotalReservationsInLastDays = async (req: express.Request, res: express.Response<ServerResponse<number>>) => {
        try {
            const { days } = req.query
            const millis = Number(days) * 24 * 60 * 60 * 1000
            const fromDate = new Date(Date.now() - millis)

            const total = await ReservationModel.countDocuments({
                startDate: {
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

}
