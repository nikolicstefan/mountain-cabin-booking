import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import session from 'express-session'
import { randomBytes } from 'crypto'
import authRouter from './routers/auth.router'
import userRouter from './routers/user.router'
import cabinRouter from './routers/cabin.router'
import reservationRouter from './routers/reservation.router'
import { startUnblockCabinJob } from './jobs/cabin.jobs'
import { startArchiveReservationJob } from './jobs/reservation.jobs'
import { startRejectExpiredPendingReservationJob } from './jobs/reservation.jobs'

const app = express()

app.use(cors({
    origin: "http://localhost:4200",
    credentials: true
}))

app.use(express.json())

const secret = randomBytes(64).toString("hex")
app.use(session({
    secret: secret,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24 // 1 day
    }
}))

mongoose.connect("mongodb://localhost:27017/mountain-cabin-db")
const connection = mongoose.connection
connection.once("open", () => {
    console.log("Database connected")
    // start cron jobs
    startUnblockCabinJob()
    startArchiveReservationJob()
    startRejectExpiredPendingReservationJob()
})

const router = express.Router()
router.use("/auth", authRouter)
router.use("/user", userRouter)
router.use("/cabin", cabinRouter)
router.use("/reservation", reservationRouter)

app.use("/uploads", express.static("uploads"))
app.use("/", router)
app.listen(4000, () => console.log(`Express server running on port 4000`))
