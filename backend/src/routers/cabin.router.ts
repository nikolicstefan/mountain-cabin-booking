import express from 'express'
import { CabinController } from '../controllers/cabin.controller'

const cabinRouter = express.Router()

cabinRouter.route("/get-total-cabins").get(
    (req, res) => new CabinController().getTotalCabins(req, res)
)

cabinRouter.route("/get-all-cabins").get(
    (req, res) => new CabinController().getAllCabins(req, res)
)

cabinRouter.route("/get-owner-cabins").get(
    (req, res) => new CabinController().getOwnerCabins(req, res)
)

cabinRouter.route("/get-admin-cabins").get(
    (req, res) => new CabinController().getAdminCabins(req, res)
)

cabinRouter.route("/get-cabin/:cabinId").get(
    (req, res) => new CabinController().getCabin(req, res)
)

cabinRouter.route("/get-cabin-reviews/:cabinId").get(
    (req, res) => new CabinController().getCabinReviews(req, res)
)

cabinRouter.route("/add-cabin").post(
    ...new CabinController().addCabin
)

cabinRouter.route("/update-cabin/:cabinId").post(
    ...new CabinController().updateCabin
)

cabinRouter.route("/delete-cabin/:cabinId").get(
    (req, res) => new CabinController().deleteCabin(req, res)
)

cabinRouter.route("/block-cabin/:cabinId").get(
    (req, res) => new CabinController().blockCabin(req, res)
)

export default cabinRouter
