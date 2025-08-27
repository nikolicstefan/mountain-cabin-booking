import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ServerResponse } from '../../../../../shared/types/server-response';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {

  url = "http://localhost:4000/reservation"

  constructor(private http: HttpClient) { }

  getTotalReservationsInLastDays(days: number) {
    return this.http.get<ServerResponse<number>>(`${this.url}/get-total-reservations-in-last-days?days=${days}`)
  }

}
