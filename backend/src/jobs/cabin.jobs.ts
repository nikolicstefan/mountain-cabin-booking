import cron from 'node-cron'
import CabinModel from '../models/cabin'

export const startUnblockCabinJob = () => {
    cron.schedule("0 0 * * *", async () => {
        try {
            const result = await CabinModel.updateMany({
                blockedUntil: {
                    $lte: new Date()
                },
                status: "blocked"
            }, {
                $set: {
                    blockedUntil: null,
                    status: "available"
                }
            })
            console.log(`Unblocked ${result.modifiedCount} cabins.`)
        } catch (err) {
            console.error(err)
        }
    })
}
