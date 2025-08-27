import { Component, OnInit } from '@angular/core';
import { UserService } from '../../services/user/user.service';
import { CabinService } from '../../services/cabin/cabin.service';
import { ReservationService } from '../../services/reservation/reservation.service';

@Component({
  selector: 'app-homepage',
  standalone: true,
  imports: [],
  templateUrl: './homepage.component.html',
  styleUrl: './homepage.component.css'
})
export class HomepageComponent implements OnInit {

  totalCabins: number = 0
  totalOwners: number = 0
  totalTourists: number = 0
  totalReservationsIn1d: number = 0
  totalReservationsIn7d: number = 0
  totalReservationsIn30d: number = 0

  constructor(
    private userService: UserService,
    private cabinService: CabinService,
    private reservationService: ReservationService
  ) { }

  ngOnInit(): void {
      this.cabinService.getTotalCabins().subscribe({
        next: (res) => {
          if (res.success && res.payload) {
            this.totalCabins = res.payload
          } else {
            console.log(res.message)
          }
        },
        error: (err) => {
          console.log(err)
        }
      })

      this.userService.getTotalOwners().subscribe({
        next: (res) => {
          if (res.success && res.payload) {
            this.totalOwners = res.payload
          } else {
            console.log(res.message)
          }
        },
        error: (err) => {
          console.log(err)
        }
      })

      this.userService.getTotalTourists().subscribe({
        next: (res) => {
          if (res.success && res.payload) {
            this.totalTourists = res.payload
          } else {
            console.log(res.message)
          }
        },
        error: (err) => {
          console.log(err)
        }
      })

      this.reservationService.getTotalReservationsInLastDays(1).subscribe({
        next: (res) => {
          if (res.success && res.payload) {
            this.totalReservationsIn1d = res.payload
          } else {
            console.log(res.message)
          }
        },
        error: (err) => {
          console.log(err)
        }
      })

      this.reservationService.getTotalReservationsInLastDays(7).subscribe({
        next: (res) => {
          if (res.success && res.payload) {
            this.totalReservationsIn7d = res.payload
          } else {
            console.log(res.message)
          }
        },
        error: (err) => {
          console.log(err)
        }
      })

      this.reservationService.getTotalReservationsInLastDays(30).subscribe({
        next: (res) => {
          if (res.success && res.payload) {
            this.totalReservationsIn30d = res.payload
          } else {
            console.log(res.message)
          }
        },
        error: (err) => {
          console.log(err)
        }
      })
  }

}
