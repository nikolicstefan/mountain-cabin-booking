import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FullCalendarComponent, FullCalendarModule } from '@fullcalendar/angular'
import daygridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import { ReservationService } from '../../../services/reservation/reservation.service';
import { Reservation } from '../../../../../../shared/models/reservation';
import { CalendarOptions } from '@fullcalendar/core/index.js';

@Component({
  selector: 'app-reservations-owner',
  standalone: true,
  imports: [ CommonModule, FullCalendarModule ],
  templateUrl: './reservations-owner.component.html',
  styleUrl: './reservations-owner.component.css'
})
export class ReservationsOwnerComponent implements OnInit {

  @ViewChild("calendar") calendarComponent!: FullCalendarComponent
  calendarOptions: CalendarOptions = {
    plugins: [daygridPlugin, interactionPlugin],
    initialView: "dayGridMonth",
    events: [],
    eventClick: (info: any) => {
      this.handleEventClick(info)
    }
  }

  viewMode: "showPendingReservations" | "showCalendar" = "showPendingReservations"
  reservations: Reservation[] = []

  constructor(private reservationService: ReservationService) { }

  ngOnInit(): void {
    this.loadReservations()
    this.refreshCalendar()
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

  private refreshCalendar() {
    this.reservationService.getOwnerCalendarReservations().subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          const events = res.payload.map((calendarReservation) => ({
            id: calendarReservation._id,
            title: calendarReservation.title,
            start: calendarReservation.start,
            end: calendarReservation.end,
            backgroundColor:
              calendarReservation.status === "pending"? "yellow" :
              calendarReservation.status === "confirmed"? "green" :
              calendarReservation.status === "rejected"? "red" : "grey",
            extendedProps: {
              calendarReservation: calendarReservation
            }
          }))

          if (this.calendarComponent) {
            const api = this.calendarComponent.getApi()
            api.removeAllEvents()
            events.forEach((event) => {
              api.addEvent(event)
            })
          } else {
            this.calendarOptions.events = events
          }
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  private handleEventClick(info: any) {
    const calendarReservation = info.event.extendedProps.calendarReservation
    if (calendarReservation.status === "pending") {
      const confirm = window.confirm("Do you want to confirm this reservation?")
      if (confirm) {
        this.confirmReservation(calendarReservation._id)
      } else {
        const reject = window.confirm("Do you want to reject this reservation?")
        if (reject) {
          this.rejectReservation(calendarReservation._id)
        }
      }
    } else {
      alert(`Reservation already ${calendarReservation.status}`)
    }
  }

  showNotes(notes: string) {
    alert(notes)
  }

  showPendingReservations() {
    this.viewMode = "showPendingReservations"
  }

  showCalendar() {
    this.viewMode = "showCalendar"
  }

  confirmReservation(reservationId: string) {
    this.reservationService.confirmPendingReservation(reservationId).subscribe({
      next: (res) => {
        if (res.success) {
          alert(res.message)
          this.loadReservations()
          this.refreshCalendar()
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
    const rejectionReason = prompt("Enter rejection reason:")
    if (!rejectionReason) {
      return
    }

    this.reservationService.rejectPendingReservation(reservationId, rejectionReason).subscribe({
      next: (res) => {
        if (res.success) {
          alert(res.message)
          this.loadReservations()
          this.refreshCalendar()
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
