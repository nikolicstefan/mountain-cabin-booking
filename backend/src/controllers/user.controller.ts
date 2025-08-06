import express from 'express'
import { body, validationResult } from 'express-validator'
import bcrypt from 'bcryptjs'
import multer from 'multer'
import sharp from 'sharp'
import path from 'path'
import { unlink } from 'fs/promises'
import UserModel from '../models/user'

const uploadsDirRelPath = "../../uploads"
const defaultImageName = "IMG-default.png"

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const destination = path.resolve(__dirname, uploadsDirRelPath)
        cb(null, destination)
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname)
        const filename = `IMG-${Date.now()}${extension}`
        cb(null, filename)
    }
})

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowedMimeTypes = ["image/jpeg", "image/png"]
        if (allowedMimeTypes.includes(file.mimetype)) {
            return cb(null, true)
        } else {
            return cb(null, false)
        }
    }
})

export class UserController {

    uploadImage(fieldName: string): express.RequestHandler {
        return (req, res) => {
            upload.single(fieldName)(req, res, async (err) => {
                if (err || !req.file) {
                    if (err) console.log(err)
                    return res.json({
                        message: "File upload error.",
                        success: false
                    })
                }

                try {
                    const { width, height } = await sharp(req.file.path).metadata()
                    if (width < 100 || height < 100 || width > 300 || height > 300) {
                        await unlink(req.file.path)
                        return res.json({
                            message: "Image dimensions must be between 100 x 100 px and 300 x 300 px.",
                            success: false
                        })
                    }

                    return res.json({
                        data: req.file.filename,
                        success: true
                    })
                } catch (err) {
                    console.log(err)
                    res.json({
                        message: "Internal server error.",
                        success: false
                    })
                }
            })
        }
    }

    deleteImage = async (req: express.Request, res: express.Response) => {
        try {
            const imageName = req.body.imageName
            const uploadsDirAbsPath = path.resolve(__dirname, uploadsDirRelPath)
            await unlink(path.join(uploadsDirAbsPath, imageName))
            return res.json({
                success: true
            })
        } catch (err) {
            console.log(err)
            res.json({
                message: "Internal server error.",
                success: false
            })
        }
    }

    registerValidators = [
        body("user.type").notEmpty().withMessage("Type is required.")
        .isIn(["host", "guest"]).withMessage("Type must be host or guest."),
        
        body("user.username").notEmpty().withMessage("Username is required.")
        .isAlphanumeric().withMessage("Username must contain only letters and numbers."),

        body("user.password").notEmpty().withMessage("Password is required.")
        .custom((value, { req }) => {
            return value == req.body.passwordConfirmation
        }).withMessage("Password and password confirmation do not match.")
        .isLength({
            min: 6,
            max: 10
        }).withMessage("Password must be between 6 and 10 characters long.")
        .matches(/^(?=[A-Za-z])/).withMessage("Password must start with a letter.")
        .matches(/(?=.*[A-Z])/).withMessage("Password must contain at least one uppercase letter.")
        .matches(/(?=.*[a-z].*[a-z].*[a-z])/).withMessage("Password must contain at least three lowercase letters.")
        .matches(/(?=.*\d)/).withMessage("Password must contain at least one digit.")
        .matches(/(?=.*[!-\/:-@\[-`{-~])/).withMessage("Password must contain at least one special character."),

        body("user.firstName").notEmpty().withMessage("First name is required."),

        body("user.lastName").notEmpty().withMessage("Last name is required."),

        body("user.sex").notEmpty().withMessage("Sex is required.")
        .isIn(['m', 'f']).withMessage("Sex must be either male (m) or female (f)."),

        body("user.address").notEmpty().withMessage("Address is required."),

        body("user.phone").notEmpty().withMessage("Contact phone number is required.")
        .isMobilePhone("sr-RS", {
            strictMode: false
        }).withMessage("Contact phone number must be valid for Serbia."),

        body("user.email").notEmpty().withMessage("Email address is required.")
        .isEmail().withMessage("Email address must be valid."),

        body("user.creditCard").notEmpty().withMessage("Credit card number is required.")
        .matches(/^(300|301|302|303)\d{12}$|^(36|38)\d{13}$|^(51|52|53|54|55)\d{14}$|^(4539|4556|4916|4532|4929|4485|4716)\d{12}$/)
        .withMessage("Credit card number must be valid.")
    ]

    registerHandler = async (req: express.Request, res: express.Response) => {
        let newUser = req.body.user
        const validationErrors = validationResult(req)
        let errors: string[] = []
        if (!validationErrors.isEmpty()) {
            errors = validationErrors.array().map(error => error.msg)
        }
        
        try {
            const existingUser = await UserModel.findOne({
                $or: [
                    { username: newUser.username },
                    { email: newUser.email }
                ]
            })

            if (existingUser) {
                if (existingUser.username === newUser.username) {
                    errors.push("An account with the given username already exists.")
                }
                if (existingUser.email === newUser.email) {
                    errors.push("An account with the given email address already exists.")
                }
            }

            newUser.password = await bcrypt.hash(newUser.password, 10)

            if (newUser.type === "guest" && newUser.image) {
                const uploadsDirAbsPath = path.resolve(__dirname, uploadsDirRelPath)
                await unlink(path.join(uploadsDirAbsPath, newUser.image))
                newUser.image = ""
            } else if (newUser.type === "host" && !newUser.image) {
                newUser.image = defaultImageName
            }

            if (errors.length > 0) {
                return res.json({
                    data: errors,
                    message: "Registration unsuccessful.",
                    success: false
                })
            }

            await new UserModel(newUser).save()

            res.json({
                message: "Registration successful.",
                success: true
            })
        } catch (err) {
            console.log(err)
            res.json({
                message: "Internal server error.",
                success: false
            })
        }
    }

    register = [this.registerValidators, this.registerHandler]

    login = async (req: express.Request, res: express.Response) => {
        const { username, password, isAdmin } = req.body

        try {
            const user = await UserModel.findOne({ username })

            if (user && ((isAdmin && user.type === "admin") || (!isAdmin && user.type !== "admin"))) {
                if (user.password) {
                    let isMatch = await bcrypt.compare(password, user.password)

                    if (isMatch) {
                        return res.json({
                            data: {
                                type: user.type,
                                username: user.username
                            },
                            message: "Login successful.",
                            success: true
                        })
                    }
                } else {
                    return res.json({
                        message: "Internal server error.",
                        success: false
                    })
                }
            }
            
            res.json({
                message: "Invalid username or password.",
                success: false
            })
        } catch (err) {
            console.log(err)
            res.json({
                message: "Internal server error.",
                success: false
            })
        }
    }

}
