import express from 'express'
import { ReservationController } from '../controllers/reservation.controller'

const reservationRouter = express.Router()

reservationRouter.route("/get-total-reservations-in-last-days").get(
    (req, res) => new ReservationController().getTotalReservationsInLastDays(req, res)
)

reservationRouter.route("/get-owner-pending-reservations").get(
    (req, res) => new ReservationController().getOwnerPendingReservations(req, res)
)

reservationRouter.route("/get-owner-calendar-reservations").get(
    (req, res) => new ReservationController().getOwnerCalendarReservations(req, res)
)

reservationRouter.route("/get-tourist-reservations").get(
    (req, res) => new ReservationController().getTouristReservations(req, res)
)

reservationRouter.route("/check-reservation").post(
    ...new ReservationController().checkReservation
)

reservationRouter.route("/add-reservation").post(
    ...new ReservationController().addReservation
)

reservationRouter.route("/confirm-pending-reservation/:reservationId").get(
    (req, res) => new ReservationController().confirmPendingReservation(req, res)
)

reservationRouter.route("/reject-pending-reservation/:reservationId").post(
    (req, res) => new ReservationController().rejectPendingReservation(req, res)
)

reservationRouter.route("/cancel-reservation/:reservationId").get(
    (req, res) => new ReservationController().cancelReservation(req, res)
)

reservationRouter.route("/add-review/:reservationId").post(
    ...new ReservationController().addReview
)

export default reservationRouter
