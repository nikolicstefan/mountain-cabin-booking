import mongoose from 'mongoose'

const Schema = mongoose.Schema

let User = new Schema({
    type: { type: String, required: true },
    username: { type: String, required: true },
    password: { type: String, required: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    sex: { type: String, required: true },
    address: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    image: { type: String },
    creditCard: { type: String, required: true }
})

export default mongoose.model("UserModel", User, "users")
