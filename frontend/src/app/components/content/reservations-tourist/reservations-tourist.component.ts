import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Reservation } from '../../../../../../shared/models/reservation';
import { ReservationService } from '../../../services/reservation/reservation.service';

@Component({
  selector: 'app-reservations-tourist',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reservations-tourist.component.html',
  styleUrl: './reservations-tourist.component.css'
})
export class ReservationsTouristComponent implements OnInit {

  viewMode: "showReservations" = "showReservations"
  currentReservations: Reservation[] = []
  archivedReservations: Reservation[] = []

  constructor(
    private reservationService: ReservationService
  ) { }

  ngOnInit(): void {
    this.loadReservations()
  }

  private loadReservations() {
    this.reservationService.getTouristReservations().subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.currentReservations = res.payload.currentReservations
          this.archivedReservations = res.payload.archivedReservations
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  cancelReservation(reservationId: string) {

  }

  leaveReview(reservationId: string) {

  }

}
