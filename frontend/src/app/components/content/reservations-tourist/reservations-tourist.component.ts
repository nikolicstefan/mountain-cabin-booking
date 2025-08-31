import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Modal } from 'bootstrap'
import { Reservation } from '../../../../../../shared/models/reservation';
import { ReservationService } from '../../../services/reservation/reservation.service';

@Component({
  selector: 'app-reservations-tourist',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reservations-tourist.component.html',
  styleUrl: './reservations-tourist.component.css'
})
export class ReservationsTouristComponent implements OnInit {

  currentReservations: Reservation[] = []
  archivedReservations: Reservation[] = []

  addReviewForm!: FormGroup
  reservationId: string | null = null
  hoverRating: number = 0

  constructor(
    private reservationService: ReservationService,
    private formBuilder: FormBuilder
  ) { }

  ngOnInit(): void {
    this.loadReservations()
    this.refreshAddReviewForm()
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

  private refreshAddReviewForm() {
    this.addReviewForm = this.formBuilder.group({
      rating: [0, [
        Validators.required,
        Validators.minLength(1),
        Validators.maxLength(5)
      ]],
      comment: [""]
    })
  }

  private showReviewModal() {
    const reviewModal = new Modal(document.getElementById("reviewModal")!)
    reviewModal.show()
  }

  private hideReviewModal() {
    const reviewModal = Modal.getInstance(document.getElementById("reviewModal")!)
    reviewModal?.hide()
  }

  canCancelReservation(startDate: string | Date) {
    const start = new Date(startDate)
    const now = new Date()
    const diff = start.getTime() - now.getTime()
    const oneDay = 1 * 24 * 60 * 60 * 1000
    return diff >= oneDay
  }

  cancelReservation(reservationId: string) {
    this.reservationService.cancelReservation(reservationId).subscribe({
      next: (res) => {
        if (res.success) {
          alert(res.message)
          this.loadReservations()
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  leaveReview(reservationId: string) {
    this.reservationId = reservationId
    this.refreshAddReviewForm()
    setTimeout(() => {
      this.showReviewModal()
    }, 100)
  }

  currentRating() {
    return this.hoverRating || this.addReviewForm.value.rating || 0
  }

  setRating(rating: number) {
    this.addReviewForm.patchValue({ rating })
  }

  addReview() {
    if (this.addReviewForm.invalid) {
      // this.addReviewForm.markAllAsTouched()
      return
    } else {
      const { rating, comment } = this.addReviewForm.value
      this.reservationService.addReview(this.reservationId!, rating, comment).subscribe({
        next: (res) => {
          if (res.success) {
            alert(res.message)
            this.loadReservations()
            this.hideReviewModal()
            this.refreshAddReviewForm()
          } else if (res.payload) {
            let errors = [res.message, ...res.payload].join('\n')
            alert(errors)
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

}
