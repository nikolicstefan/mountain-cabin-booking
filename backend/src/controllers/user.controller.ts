import express from 'express'
import { users } from '../data'

export class UserController {
    login = (req: express.Request, res: express.Response) => {
        let username = req.body.username
        let password = req.body.password
        let found = false

        for (let i = 0; i < users.length; i++) {
            if (users[i].username == username && users[i].password == password) {
                found = true
                res.json(users[i])
            }
        }

        if (!found) {
            res.json(null)
        }
    }
}
