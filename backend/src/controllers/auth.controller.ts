import express from 'express'
import { body, validationResult } from 'express-validator'
import bcrypt from 'bcryptjs'
import multer from 'multer'
import sharp from 'sharp'
import path from 'path'
import { unlink } from 'fs/promises'
import UserModel from '../models/user'
import { User } from '../../../shared/models/user'
import { ServerResponse } from '../../../shared/types/server-response'
import { CurrentUser } from '../../../shared/types/current-user'

const uploadsDir = path.join(process.cwd(), "uploads/users")
const defaultImageName = "IMG-default.png"

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir)
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname)
        const filename = `IMG-${Date.now()}${extension}`
        cb(null, filename)
    }
})

const multerInstance = multer({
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

export class AuthController {

    multipartFormDataParser = (req: express.Request, res: express.Response<ServerResponse<null>>, next: express.NextFunction) => {
        multerInstance.single("image")(req, res, async (err) => {
            if (err) {
                console.error(err)
                if (req.file) {
                    await unlink(req.file.path).catch(() => {})
                }
                req.body.multerError = "File upload error."
            } else if (!req.file) {
                req.body.multerError = "No file uploaded."
            } else {
                try {
                    const { width, height } = await sharp(req.file.path).metadata()
                    if (width < 100 || height < 100 || width > 300 || height > 300) {
                        await unlink(req.file.path)
                        req.body.multerError = "Image dimensions must be between 100 x 100 px and 300 x 300 px."
                    }
                } catch (err) {
                    console.error(err)
                    if (req.file) {
                        await unlink(req.file.path).catch(() => {})
                    }
                    req.body.multerError = "Internal server error."
                }
            }
            try {
                req.body.user = JSON.parse(req.body.user)
                next()
            } catch (err) {
                console.error(err)
                if (req.file) {
                    await unlink(req.file.path).catch(() => {})
                }
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        })
    }

    registerValidators = [
        body("user.type").notEmpty().withMessage("Type is required.")
        .isIn(["owner", "tourist"]).withMessage("Type must be owner or tourist."),
        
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

    registerHandler = async (req: express.Request, res: express.Response<ServerResponse<string[]>>) => {
        let newUser: User = { ...req.body.user }
        let errors: string[] = []

        const validationErrors = validationResult(req)
        if (!validationErrors.isEmpty()) {
            errors = validationErrors.array().map(error => error.msg)
        }

        if (req.body.multerError && newUser.image === "selected") {
            errors.push(req.body.multerError)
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

            if (errors.length > 0) {
                return res.json({
                    payload: errors,
                    message: "Registration unsuccessful.",
                    success: false
                })
            }

            newUser.password = await bcrypt.hash(newUser.password, 10)
            newUser.status = "pending"

            if (newUser.type === "tourist") {
                if (req.file) {
                    await unlink(req.file.path)
                }
                newUser.image = defaultImageName
            } else if (newUser.type === "owner") {
                if (req.file && newUser.image === "selected") {
                    newUser.image = req.file.filename
                } else {
                    newUser.image = defaultImageName
                }
            }

            await new UserModel(newUser).save()

            return res.json({
                message: "Registration successful.",
                success: true
            })
        } catch (err) {
            console.error(err)
            return res.json({
                message: "Internal server error.",
                success: false
            })
        }
    }

    register = [this.multipartFormDataParser, this.registerValidators, this.registerHandler]

    login = async (req: express.Request, res: express.Response<ServerResponse<CurrentUser>>) => {
        const { username, password, isAdmin } = req.body

        try {
            const user = await UserModel.findOne({ username })

            if (user && user.status === "active" &&
                ((isAdmin && user.type === "admin") || (!isAdmin && user.type !== "admin"))) {
                if (user.password) {
                    let isMatch = await bcrypt.compare(password, user.password)

                    if (isMatch && user.type && user.username) {
                        const currentUser = {
                            _id: user._id.toString(),
                            type: user.type,
                            username: user.username
                        }

                        req.session.user = currentUser

                        return res.json({
                            payload: currentUser,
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

            return res.json({
                message: "Invalid username or password.",
                success: false
            })
        } catch (err) {
            console.error(err)
            return res.json({
                message: "Internal server error.",
                success: false
            })
        }
    }

    loadCurrentUser = (req: express.Request, res: express.Response<ServerResponse<CurrentUser>>) => {
        if (req.session.user) {
            return res.json({
                payload: req.session.user,
                success: true
            })
        } else {
            return res.json({
                message: "Not logged in.",
                success: false
            })
        }
    }

    updateUserValidators = [
        body("user.phone").optional({
            checkFalsy: true
        })
        .isMobilePhone("sr-RS", {
            strictMode: false
        }).withMessage("Contact phone number must be valid for Serbia."),

        body("user.email").optional({
            checkFalsy: true
        })
        .isEmail().withMessage("Email address must be valid."),

        body("user.creditCard").optional({
            checkFalsy: true
        })
        .matches(
            /^(300|301|302|303)\d{12}$|^(36|38)\d{13}$|^(51|52|53|54|55)\d{14}$|^(4539|4556|4916|4532|4929|4485|4716)\d{12}$/
        ).withMessage("Credit card number must be valid.")
    ]

    updateUserHandler = async (req: express.Request, res: express.Response<ServerResponse<string[]>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            let newUser = { ...req.body.user }
            let errors: string[] = []

            const validationErrors = validationResult(req)
            if (!validationErrors.isEmpty()) {
                errors = validationErrors.array().map(error => error.msg)
            }

            if (req.body.multerError && newUser.image === "selected") {
                errors.push(req.body.multerError)
            }

            if (errors.length > 0) {
                return res.json({
                    payload: errors,
                    message: "Registration unsuccessful.",
                    success: false
                })
            }

            try {
                const user = await UserModel.findById(currentUser._id)

                if (user) {
                    for (const key in newUser) {
                        if (newUser[key] === "" || newUser[key] === null || newUser[key] === undefined) {
                            delete newUser[key]
                        }
                    }

                    if (req.file && newUser.image === "selected") {
                        if (user.image && user.image !== defaultImageName) {
                            await unlink(path.join(uploadsDir, user.image))
                        }
                        
                        newUser.image = req.file.filename
                    }

                    Object.assign(user, newUser)
                    await user.save()

                    return res.json({
                        message: "User update successful.",
                        success: true
                    })
                } else {
                    return res.json({
                        message: "User not found.",
                        success: false
                    })
                }
            } catch (err) {
                console.error(err)
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        } else {
            return res.json({
                message: "Not logged in.",
                success: false
            })
        }
    }

    updateUser = [this.multipartFormDataParser,this.updateUserValidators, this.updateUserHandler]

    updateSelectedUserHandler = async (req: express.Request, res: express.Response<ServerResponse<string[]>>) => {
        const currentUser = req.session.user
        if (currentUser) {
            if (currentUser.type !== "admin") {
                return res.json({
                    message: "User is not an admin.",
                    success: false
                })
            }

            const { userId } = req.params
            let newUser = { ...req.body.user }
            let errors: string[] = []

            const validationErrors = validationResult(req)
            if (!validationErrors.isEmpty()) {
                errors = validationErrors.array().map(error => error.msg)
            }

            if (req.body.multerError && newUser.image === "selected") {
                errors.push(req.body.multerError)
            }

            if (errors.length > 0) {
                return res.json({
                    payload: errors,
                    message: "Registration unsuccessful.",
                    success: false
                })
            }

            try {
                const user = await UserModel.findById(userId)

                if (user) {
                    for (const key in newUser) {
                        if (newUser[key] === "" || newUser[key] === null || newUser[key] === undefined) {
                            delete newUser[key]
                        }
                    }

                    if (req.file && newUser.image === "selected") {
                        if (user.image && user.image !== defaultImageName) {
                            await unlink(path.join(uploadsDir, user.image))
                        }
                        
                        newUser.image = req.file.filename
                    }

                    Object.assign(user, newUser)
                    await user.save()

                    return res.json({
                        message: "User update successful.",
                        success: true
                    })
                } else {
                    return res.json({
                        message: "User not found.",
                        success: false
                    })
                }
            } catch (err) {
                console.error(err)
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        } else {
            return res.json({
                message: "Not logged in.",
                success: false
            })
        }
    }

    updateSelectedUser = [this.multipartFormDataParser, this.updateUserValidators, this.updateSelectedUserHandler]

    changePasswordValidators = [
        body("newPassword").notEmpty().withMessage("New password is required.")
        .custom((value, { req }) => {
            return value == req.body.newPasswordConfirmation
        }).withMessage("New password and new password confirmation do not match.")
        .isLength({
            min: 6,
            max: 10
        }).withMessage("New password must be between 6 and 10 characters long.")
        .matches(/^(?=[A-Za-z])/).withMessage("New password must start with a letter.")
        .matches(/(?=.*[A-Z])/).withMessage("New password must contain at least one uppercase letter.")
        .matches(/(?=.*[a-z].*[a-z].*[a-z])/).withMessage("New password must contain at least three lowercase letters.")
        .matches(/(?=.*\d)/).withMessage("New password must contain at least one digit.")
        .matches(/(?=.*[!-\/:-@\[-`{-~])/).withMessage("New password must contain at least one special character.")
    ]

    changePasswordHandler = async (req: express.Request, res: express.Response<ServerResponse<string[]>>) => {
        const currentUser = req.session.user        
        if (currentUser) {
            const { oldPassword, newPassword } = req.body
            const validationErrors = validationResult(req)
            let errors: string[] = []

            if (!validationErrors.isEmpty()) {
                errors = validationErrors.array().map(error => error.msg)
            }

            if (errors.length > 0) {
                return res.json({
                    payload: errors,
                    message: "Password change unsuccessful.",
                    success: false
                })
            }

            try {
                const user = await UserModel.findById(currentUser._id)

                if (user) {
                    if (user.password) {
                        let isMatch = await bcrypt.compare(oldPassword, user.password)

                        if (isMatch) {
                            user.password = await bcrypt.hash(newPassword, 10)

                            await user.save()

                            req.session.destroy((err) => {
                                if (err) {
                                    console.log(err)
                                    return res.json({
                                        message: "Internal server error.",
                                        success: false
                                    })
                                }

                                res.clearCookie("connect.sid")

                                return res.json({
                                    message: "Password change successful.",
                                    success: true
                                })
                            })
                        } else {
                            return res.json({
                                message: "Invalid password.",
                                success: false
                            })
                        }
                    } else {
                        return res.json({
                            message: "Internal server error.",
                            success: false
                        })
                    }
                } else {
                    return res.json({
                        message: "User not found.",
                        success: false
                    })
                }
            } catch (err) {
                console.error(err)
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
        } else {
            return res.json({
                message: "Not logged in.",
                success: false
            })
        }
    }

    changePassword = [this.changePasswordValidators, this.changePasswordHandler]

    logout = (req: express.Request, res: express.Response<ServerResponse<null>>) => {
        req.session.destroy((err) => {
            if (err) {
                console.log(err)
                return res.json({
                    message: "Internal server error.",
                    success: false
                })
            }
            res.clearCookie("connect.sid")
            return res.json({
                message: "Logout successful.",
                success: true
            })
        })
    }

}
