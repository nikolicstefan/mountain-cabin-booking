import { Reservation } from "./reservation"

export interface Price {
  summer: number
  winter: number
}

export interface Coordinates {
  latitude: number
  longitude: number
}

export class Cabin {

  owner: string = "" // mongoose.Types.ObjectId as string
  name: string = ""
  location: string = ""
  services: string = ""
  price: Price = {
    summer: 0,
    winter: 0
  }
  phone: string = ""
  coordinates: Coordinates = {
    latitude: 0,
    longitude: 0
  }
  images: string[] = []
  reservations: string[] = [] // mongoose.Types.ObjectId as string
  isBlocked: boolean = false
  blockedUntil: Date = new Date()
  createdAt: Date = new Date()

  constructor(data?: Partial<Cabin>) {
    Object.assign(this, data)
  }

}
