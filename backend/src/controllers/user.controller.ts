import express from 'express'
import UserModel from '../models/user'

export class UserController {
    login = (req: express.Request, res: express.Response) => {
        let username = req.body.username
        let password = req.body.password

        UserModel.findOne({
            "username": username,
            "password": password
        }).then(user => {
            res.json(user)
        }).catch(err => {
            console.log(err)
        })
    }
}
