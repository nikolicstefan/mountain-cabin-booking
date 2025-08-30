import cron from 'node-cron'
import ReservationModel from '../models/reservation'

export const startArchiveReservationsJob = () => {
    cron.schedule("00 00 * * *", async () => {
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

export const startRejectExpiredPendingReservationsJob = () => {
    cron.schedule("00 00 * * *", async () => {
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
