export class User {

  _id?: string = "" // mongoose.Types.ObjectId as string
  status: string = "" // "pending" | "active" | "deactivated"
  type: string = "" // "admin" | "owner" | "tourist"
  username: string = ""
  password: string = ""
  firstName: string = ""
  lastName: string = ""
  sex: string = "" // "m" | "f"
  address: string = ""
  phone: string = ""
  email: string = ""
  image: string = ""
  creditCard: string = ""
  createdAt?: Date = new Date() 

  constructor(data?: Partial<User>) {
    Object.assign(this, data)
  }

}
