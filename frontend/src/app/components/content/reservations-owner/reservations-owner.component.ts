import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReservationService } from '../../../services/reservation/reservation.service';
import { Reservation } from '../../../../../../shared/models/reservation';

@Component({
  selector: 'app-reservations-owner',
  standalone: true,
  imports: [ CommonModule ],
  templateUrl: './reservations-owner.component.html',
  styleUrl: './reservations-owner.component.css'
})
export class ReservationsOwnerComponent implements OnInit {

  reservations: Reservation[] = []

  constructor(private reservationService: ReservationService) { }

  ngOnInit(): void {
    this.loadReservations()
  }

  private loadReservations() {
    this.reservationService.getOwnerPendingReservations().subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.reservations = res.payload
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  showNotes(notes: string) {
    alert(notes)
  }

  confirmReservation(reservationId: string) {
    this.reservationService.confirmPendingReservation(reservationId).subscribe({
      next: (res) => {
        if (res.success) {
          alert(res.message)
          this.loadReservations()
        } else {
          alert(res.message)
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  rejectReservation(reservationId: string) {
    const rejectionReason = prompt("Please, enter rejection reason:")
    if (!rejectionReason) {
      return
    }

    this.reservationService.rejectPendingReservation(reservationId, rejectionReason).subscribe({
      next: (res) => {
        if (res.success) {
          alert(res.message)
          this.loadReservations()
        } else {
          alert(res.message)
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

}
