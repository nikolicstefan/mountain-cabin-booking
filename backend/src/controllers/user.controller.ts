import express from 'express'
import UserModel from '../models/user'

export class UserController {

    login = async (req: express.Request, res: express.Response) => {
        const { username, password } = req.body
        
        try {
            const user = await UserModel.findOne({ username, password })
            res.json(user)
        } catch (err) {
            console.log(err)
            res.json(null)
        }
    }

}
