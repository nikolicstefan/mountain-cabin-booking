import mongoose from 'mongoose'

const Schema = mongoose.Schema

let User = new Schema({
    status: { type: String }, // ["pending", "active", "deactivated"]
    type: { type: String }, // ["admin", "owner", "tourist"]
    username: { type: String },
    password: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    sex: { type: String }, // ["m", "f"]
    address: { type: String },
    phone: { type: String },
    email: { type: String },
    image: { type: String },
    creditCard: { type: String }
}, {
    timestamps: true
})

export default mongoose.model("UserModel", User, "users")
