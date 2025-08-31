import mongoose from 'mongoose'

const Schema = mongoose.Schema

let Reservation = new Schema({
    cabin: { type: mongoose.Schema.Types.ObjectId, ref: "CabinModel" },
    tourist: { type: mongoose.Schema.Types.ObjectId, ref: "UserModel" },
    status: { type: String }, // ["pending", "confirmed", "rejected", "archived"]
    startDate: { type: Date },
    endDate: { type: Date },
    adults: { type: Number },
    children: { type: Number },
    totalPrice: { type: Number },
    creditCard: { type: String },
    notes: { type: String },
    review: {
        rating: { type: Number },
        comment: { type: String },
    },
    rejectionReason: { type: String }
}, {
    timestamps: true
})

export default mongoose.model("ReservationModel", Reservation, "reservations")
