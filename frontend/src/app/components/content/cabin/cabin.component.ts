import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import * as L from 'leaflet';
import { AuthService } from '../../../services/auth/auth.service';
import { CabinService } from '../../../services/cabin/cabin.service';
import { ReservationService } from '../../../services/reservation/reservation.service';
import { UserService } from '../../../services/user/user.service';
import { validatorStartDateInFuture } from '../../../validators/start-date-in-future.validator';
import { validatorStartDateCheckIn } from '../../../validators/start-date-check-in.validator';
import { validatorEndDateCheckOut } from '../../../validators/end-date-check-out.validator';
import { validatorStartDateBeforeEndDate } from '../../../validators/start-date-before-end-date';
import { utilIsInvalid } from '../../../utils/auth.utils';
import { Cabin } from '../../../../../../shared/models/cabin';
import { Reservation, Review } from '../../../../../../shared/models/reservation';
import { User } from '../../../../../../shared/models/user';
import { CurrentUser } from '../../../../../../shared/types/current-user';

const iconRetinaUrl = "assets/leaflet/marker-icon-2x.png"
const iconUrl = "assets/leaflet/marker-icon.png"
const shadowUrl = "assets/leaflet/marker-shadow.png"

const defaultIcon = L.icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

L.Marker.prototype.options.icon = defaultIcon

@Component({
  selector: 'app-cabin',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule ],
  templateUrl: './cabin.component.html',
  styleUrl: './cabin.component.css'
})
export class CabinComponent implements OnInit {

  currentUser$: Observable<CurrentUser | null> = new Observable<CurrentUser | null>()

  viewMode: "showCabin" | "reservationStep1" | "reservationStep2" = "showCabin"
  cabinId: string | null = null
  cabin: Cabin = new Cabin()
  user: User = new User()

  map!: L.Map

  reviews: Review[] = []
  currentReviewIndex = 0

  addReservationForm!: FormGroup
  reservation: Reservation = new Reservation()

  constructor(
    private authService: AuthService,
    private cabinService: CabinService,
    private reservationService: ReservationService,
    private userService: UserService,
    private route: ActivatedRoute,
    private formBuilder: FormBuilder
  ) { }

  ngOnInit(): void {
    this.cabinId = this.route.snapshot.paramMap.get("cabinId")
    this.currentUser$ = this.authService.currentUser$
    this.loadUser()
    this.loadCabin()
    this.loadReviews()
  }

  private loadUser() {
    this.userService.getUser().subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.user = res.payload
          this.resetAddReservationForm()
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  private loadCabin() {
    this.cabinService.getCabin(this.cabinId!).subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.cabin = res.payload
          if (this.cabin.coordinates.latitude && this.cabin.coordinates.longitude) {
            setTimeout(() => {
              this.initMap(this.cabin.coordinates.latitude!, this.cabin.coordinates.longitude!)
            }, 50)
          }
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  private loadReviews() {
    this.cabinService.getCabinReviews(this.cabinId!).subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.reviews = res.payload
          this.currentReviewIndex = 0
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  private initMap(latitude: number, longitude: number) {
    if (this.map) {
      this.map.off()
      this.map.remove()
    }

    this.map = L.map("map").setView([latitude, longitude], 13) // cabin.coordinates

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(this.map)

    L.marker([latitude, longitude], {
      draggable: false
    }).addTo(this.map)
  }

  private resetAddReservationForm() {
    this.addReservationForm = this.formBuilder.group({
      startDate: ["", [
        Validators.required,
        validatorStartDateInFuture,
        validatorStartDateCheckIn
      ]],
      endDate: ["", [
        Validators.required,
        validatorEndDateCheckOut
      ]],
      adults: [1, [
        Validators.required,
        Validators.min(1)
      ]],
      children: [0, [
        Validators.required,
        Validators.min(0)
      ]],
      totalPrice: [0, Validators.min(0)],
      creditCard: [this.user.creditCard, [
        Validators.required,
        Validators.pattern(
          "^(300|301|302|303)\\d{12}$|" +
          "^(36|38)\\d{13}$|" +
          "^(51|52|53|54|55)\\d{14}$|" +
          "^(4539|4556|4916|4532|4929|4485|4716)\\d{12}$"
        )
      ]],
      notes: ["", Validators.maxLength(500)]
    }, {
      validators: validatorStartDateBeforeEndDate("startDate", "endDate")
    })
  }

  isInvalid(controlName: string): boolean {
    return utilIsInvalid(this.addReservationForm, controlName)
  }

  round(value: number) {
    return Math.round(value)
  }

  previousReview() {
    if (this.reviews.length > 0) {
      this.currentReviewIndex = (this.currentReviewIndex - 1 + this.reviews.length) % this.reviews.length
    }
  }

  nextReview() {
    if (this.reviews.length > 0) {
      this.currentReviewIndex = (this.currentReviewIndex + 1) % this.reviews.length
    }
  }

  currentReview(): Review | null {
    if (this.reviews.length > 0) {
      return this.reviews[this.currentReviewIndex]
    } else {
      return null
    }
  }

  showCabin() {
    this.loadCabin()
    this.resetAddReservationForm()
    this.viewMode = "showCabin"
  }

  reserveCabin() {
    this.resetAddReservationForm()
    this.viewMode = "reservationStep1"
  }

  checkReservation() {
    if (this.addReservationForm.invalid) {
      this.addReservationForm.markAllAsTouched()
      return
    } else {
      const reservation = new Reservation(this.addReservationForm.value)

      reservation.cabin = this.cabinId!

      this.reservationService.checkReservation(reservation).subscribe({
        next: (res) => {
          if (res.success) {
            if (res.payload && res.payload.length > 0) {
              const totalPrice = Number(res.payload[0])
              this.addReservationForm.get("totalPrice")?.setValue(totalPrice)
              this.viewMode = "reservationStep2"
            }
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

  addReservation() {
    if (this.addReservationForm.invalid) {
      this.addReservationForm.markAllAsTouched()
      return
    } else {
      const reservation = new Reservation(this.addReservationForm.value)

      reservation.cabin = this.cabinId!

      this.reservationService.addReservation(reservation).subscribe({
        next: (res) => {
          if (res.success) {
            alert(res.message)
            this.showCabin()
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
