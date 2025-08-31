export interface Review {
  rating: number | null
  comment: string | null
  touristUsername?: string | null
}

export class Reservation {

  _id?: string = "" // mongoose.Types.ObjectId as string
  cabin: string = "" // mongoose.Types.ObjectId as string
  tourist: string = "" // mongoose.Types.ObjectId as string
  status: string = "" // "pending" | "confirmed" | "rejected" | "archived"
  createdAt?: Date = new Date()
  startDate: Date = new Date()
  endDate: Date = new Date()
  adults: number = 0
  children: number = 0
  totalPrice: number = 0
  creditCard: string = ""
  notes: string = ""
  review: Review = {
    rating: null,
    comment: null
  }
  rejectionReason: string = ""
  cabinName?: string = ""
  cabinLocation?: string = ""
  touristUsername?: string = ""

  constructor(data?: Partial<Reservation>) {
    Object.assign(this, data)
  }

}

