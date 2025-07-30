import mongoose from 'mongoose'

const Schema = mongoose.Schema

let User = new Schema({
    type: { type: String },
    username: { type: String },
    password: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    sex: { type: String },
    address: { type: String },
    phone: { type: String },
    email: { type: String },
    image: { type: String },
    creditCard: { type: String }
})

export default mongoose.model("UserModel", User, "users")
