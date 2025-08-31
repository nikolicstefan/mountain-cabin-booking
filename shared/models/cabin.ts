import { Reservation } from "./reservation"

export interface Price {
  summer: number | null
  winter: number | null
}

export interface Coordinates {
  latitude: number | null
  longitude: number | null
}

export class Cabin {

  _id?: string = "" // mongoose.Types.ObjectId as string
  owner?: string = "" // mongoose.Types.ObjectId as string
  status: string = "" // "available" | "blocked"
  name: string = ""
  location: string = ""
  services: string = ""
  price: Price = {
    summer: null,
    winter: null
  }
  phone: string = ""
  coordinates: Coordinates = {
    latitude: null,
    longitude: null
  }
  images: string[] = []
  blockedUntil: Date | null = null
  avgRating?: number | null = null
  isPoorlyRated?: boolean = false
  ownerUsername?: string = ""

  constructor(data?: Partial<Cabin>) {
    Object.assign(this, data)
  }

}
