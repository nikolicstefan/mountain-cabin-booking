import express from 'express'
import { AuthController } from '../controllers/auth.controller'

const authRouter = express.Router()

authRouter.route("/register").post(
    ...new AuthController().register
)

authRouter.route("/login").post(
    (req, res) => new AuthController().login(req, res)
)

authRouter.route("/load-current-user").get(
    (req, res) => new AuthController().loadCurrentUser(req, res)
)

authRouter.route("/update-user").post(
    ...new AuthController().updateUser
)

authRouter.route("/update-selected-user/:userId").post(
    ...new AuthController().updateSelectedUser
)

authRouter.route("/change-password").post(
    ...new AuthController().changePassword
)

authRouter.route("/logout").get(
    (req, res) => new AuthController().logout(req, res)
)

export default authRouter
