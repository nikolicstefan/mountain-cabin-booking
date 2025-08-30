import express from 'express'
import { ReservationController } from '../controllers/reservation.controller'

const reservationRouter = express.Router()

reservationRouter.route("/get-total-reservations-in-last-days").get(
    (req, res) => new ReservationController().getTotalReservationsInLastDays(req, res)
)

reservationRouter.route("/check-reservation").post(
    ...new ReservationController().checkReservation
)

reservationRouter.route("/add-reservation").post(
    ...new ReservationController().addReservation
)

export default reservationRouter
