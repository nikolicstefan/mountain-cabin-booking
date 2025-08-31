import { Reservation } from '../models/reservation'

export interface TouristReservations {
    currentReservations: Reservation[]
    archivedReservations: Reservation[]
}
