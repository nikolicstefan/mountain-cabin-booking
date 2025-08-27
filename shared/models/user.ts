export class User {

  type: string = ""
  username: string = ""
  password: string = ""
  firstName: string = ""
  lastName: string = ""
  sex: string = ""
  address: string = ""
  phone: string = ""
  email: string = ""
  image: string = ""
  creditCard: string = ""

  constructor(data?: Partial<User>) {
    Object.assign(this, data)
  }

}
