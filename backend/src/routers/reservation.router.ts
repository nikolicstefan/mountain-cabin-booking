import express from 'express'
import { ReservationController } from '../controllers/reservation.controller'

const reservationRouter = express.Router()

reservationRouter.route("/get-total-reservations-in-last-days").get(
    (req, res) => new ReservationController().getTotalReservationsInLastDays(req, res)
)

export default reservationRouter
