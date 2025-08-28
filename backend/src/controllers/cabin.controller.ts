import express from 'express'
import { ServerResponse } from '../../../shared/types/server-response'
import CabinModel from '../models/cabin'
import { Cabin } from '../../../shared/models/cabin'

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

}
