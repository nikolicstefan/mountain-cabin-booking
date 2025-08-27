import { kMaxLength } from 'buffer'
import mongoose from 'mongoose'

const Schema = mongoose.Schema

let Reservation = new Schema({
    cabin: { type: mongoose.Schema.Types.ObjectId, ref: "CabinModel" },
    tourist: { type: mongoose.Schema.Types.ObjectId, ref: "UserModel" },
    createdAt: { type: Date },
    startDate: { type: Date },
    endDate: { type: Date },
    adults: { type: Number },
    children: { type: Number },
    totalPrice: { type: Number },
    creditCard: { type: String },
    notes: { type: String },
    status: { type: String },
    review: {
        rating: { type: Number },
        comment: { type: String },
    }
})

export default mongoose.model("ReservationModel", Reservation, "reservations")
