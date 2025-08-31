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

userRouter.route("/get-selected-user/:userId").get(
    (req, res) => new UserController().getSelectedUser(req, res)
)

userRouter.route("/get-all-registered-users").get(
    (req, res) => new UserController().getAllRegisteredUsers(req, res)
)

userRouter.route("/get-all-pending-users").get(
    (req, res) => new UserController().getAllPendingUsers(req, res)
)

userRouter.route("/activate-user/:userId").get(
    (req, res) => new UserController().activateUser(req, res)
)

userRouter.route("/deactivate-user/:userId").get(
    (req, res) => new UserController().deactivateUser(req, res)
)

export default userRouter
