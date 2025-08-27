import express from 'express'
import { UserController } from '../controllers/user.controller'

const userRouter = express.Router()

userRouter.route("/get-total-owners").get(
    (req, res) => new UserController().getTotalOwners(req, res)
)

userRouter.route("/get-total-tourists").get(
    (req, res) => new UserController().getTotalTourists(req, res)
)

userRouter.route("/get-user").get(
    (req, res) => new UserController().getUser(req, res)
)

export default userRouter
