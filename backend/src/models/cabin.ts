import mongoose from 'mongoose'

const Schema = mongoose.Schema

let Cabin = new Schema({
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "UserModel" },
    name: { type: String },
    location: { type: String },
    services: { type: String },
    price: {
        summer: { type: Number },
        winter: { type: Number }
    },
    phone: { type: String },
    coordinates: {
        latitude: { type: Number },
        longitude: { type: Number }
    },
    images: [{ type: String }],
    reservations: [{ type: mongoose.Schema.Types.ObjectId, ref: "ReservationModel" }],
    isBlocked: { type: Boolean },
    blockedUntil: { type: Date },
    createdAt: { type: Date }
})

export default mongoose.model("CabinModel", Cabin, "cabins")
