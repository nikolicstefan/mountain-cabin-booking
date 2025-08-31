import cron from 'node-cron'
import ReservationModel from '../models/reservation'

export const startArchiveReservationJob = () => {
    cron.schedule("0 0 * * *", async () => {
        try {
            const result = await ReservationModel.updateMany({
                endDate: {
                    $lte: new Date()
                },
                status: "confirmed"
            }, {
                $set: {
                    status: "archived"
                }
            })
            console.log(`Archived ${result.modifiedCount} reservations.`)
        } catch (err) {
            console.error(err)
        }
    })
}

export const startRejectExpiredPendingReservationJob = () => {
    cron.schedule("0 0 * * *", async () => {
        try {
            const result = await ReservationModel.updateMany({
                startDate: {
                    $lte: new Date()
                },
                status: "pending"
            }, {
                $set: {
                    status: "rejected"
                }
            })
            console.log(`Rejected ${result.modifiedCount} reservations.`)
        } catch (err) {
            console.error(err)
        }
    })
}
