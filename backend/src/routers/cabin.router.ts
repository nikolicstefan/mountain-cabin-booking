import express from 'express'
import { CabinController } from '../controllers/cabin.controller'

const cabinRouter = express.Router()

cabinRouter.route("/get-total-cabins").get(
    (req, res) => new CabinController().getTotalCabins(req, res)
)

export default cabinRouter
