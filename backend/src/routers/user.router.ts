import express from 'express'
import { UserController } from '../controllers/user.controller'

const userRouter = express.Router()

userRouter.route("/upload-image").post(
    new UserController().uploadImage("image")
)

userRouter.route("/delete-image").post(
    (req, res) => new UserController().deleteImage(req, res)
)

userRouter.route("/register").post(
    ...new UserController().register
)

userRouter.route("/login").post(
    (req, res) => new UserController().login(req, res)
)

export default userRouter
