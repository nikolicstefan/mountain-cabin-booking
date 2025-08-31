import mongoose from 'mongoose'

const Schema = mongoose.Schema

let Cabin = new Schema({
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "UserModel" },
    status: { type: String }, // ["available", "blocked"]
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
    blockedUntil: { type: Date }
})

export default mongoose.model("CabinModel", Cabin, "cabins")
