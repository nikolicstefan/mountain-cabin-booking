import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ServerResponse } from '../../../../../shared/types/server-response';
import { CalendarReservation } from '../../../../../shared/types/calendar-reservation'
import { TouristReservations } from '../../../../../shared/types/tourist-reservations'
import { Reservation } from '../../../../../shared/models/reservation';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {

  url = "http://localhost:4000/reservation"

  constructor(private http: HttpClient) { }

  getTotalReservationsInLastDays(days: number) {
    return this.http.get<ServerResponse<number>>(`${this.url}/get-total-reservations-in-last-days?days=${days}`)
  }

  getOwnerPendingReservations() {
    return this.http.get<ServerResponse<Reservation[]>>(`${this.url}/get-owner-pending-reservations`, {
      withCredentials: true
    })
  }

  getOwnerCalendarReservations() {
    return this.http.get<ServerResponse<CalendarReservation[]>>(`${this.url}/get-owner-calendar-reservations`, {
      withCredentials: true
    })
  }

  getTouristReservations() {
    return this.http.get<ServerResponse<TouristReservations>>(`${this.url}/get-tourist-reservations`, {
      withCredentials: true
    })
  }

  checkReservation(reservation: Reservation) {
    const payload = reservation
    return this.http.post<ServerResponse<string[]>>(`${this.url}/check-reservation`, payload, {
      withCredentials: true
    })
  }

  addReservation(reservation: Reservation) {
    const payload = reservation
    return this.http.post<ServerResponse<string[]>>(`${this.url}/add-reservation`, payload, {
      withCredentials: true
    })
  }

  confirmPendingReservation(reservationId: string) {
    return this.http.get<ServerResponse<null>>(`${this.url}/confirm-pending-reservation/${reservationId}`, {
      withCredentials: true
    })
  }

  rejectPendingReservation(reservationId: string, rejectionReason: string) {
    const payload = { rejectionReason }
    return this.http.post<ServerResponse<null>>(`${this.url}/reject-pending-reservation/${reservationId}`, payload, {
      withCredentials: true
    })
  }

  cancelReservation(reservationId: string) {
    return this.http.get<ServerResponse<null>>(`${this.url}/cancel-reservation/${reservationId}`, {
      withCredentials: true
    })
  }

  addReview(reservationId: string, rating: number, comment: string) {
    const payload = { rating, comment }
    return this.http.post<ServerResponse<string[]>>(`${this.url}/add-review/${reservationId}`, payload, {
      withCredentials: true
    })
  }

}
