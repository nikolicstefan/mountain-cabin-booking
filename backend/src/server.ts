import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import userRouter from './routers/user.router'

const app = express()
app.use(cors())
app.use(express.json())

mongoose.connect("mongodb://localhost:27017/planinska-vikendica-db")
const connection = mongoose.connection
connection.once("open", () => {
    console.log("Database connected")
})

const router = express.Router()
router.use("/users", userRouter)

app.use("/uploads", express.static("uploads"))
app.use("/", router)
app.listen(4000, () => console.log(`Express server running on port 4000`))
