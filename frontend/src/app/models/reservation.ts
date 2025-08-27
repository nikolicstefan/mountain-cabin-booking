export interface Review {
  rating: number
  comment: string
}

export class Reservation {

  cabin: string = "" // mongoose.Types.ObjectId as string
  tourist: string = "" // mongoose.Types.ObjectId as string,
  createdAt: Date = new Date()
  startDate: Date = new Date()
  endDate: Date = new Date()
  adults: number = 0
  children: number = 0
  totalPrice: number = 0
  creditCard: string = ""
  notes: string = ""
  status: string = ""
  review: Review = {
    rating: 0,
    comment: ""
  }

  constructor(data?: Partial<Reservation>) {
    Object.assign(this, data)
  }

}

