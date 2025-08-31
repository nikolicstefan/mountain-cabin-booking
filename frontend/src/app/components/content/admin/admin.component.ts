import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../../services/user/user.service';
import { User } from '../../../../../../shared/models/user';
import { Cabin } from '../../../../../../shared/models/cabin';
import { CabinService } from '../../../services/cabin/cabin.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {

  viewMode: "showRegisteredUsers" | "showPendingUsers" | "showCabins" = "showRegisteredUsers"
  registeredUsers: User[] = []
  pendingUsers: User[] = []
  cabins: Cabin[] = []

  constructor(
    private userService: UserService,
    private cabinService: CabinService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadRegisteredUsers()
    this.loadPendingUsers()
    this.loadCabins()
  }

  private loadRegisteredUsers() {
    this.userService.getAllRegisteredUsers().subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.registeredUsers = res.payload
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  private loadPendingUsers() {
    this.userService.getAllPendingUsers().subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.pendingUsers = res.payload
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  private loadCabins() {
    this.cabinService.getAdminCabins().subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.cabins = res.payload
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  round(value: number) {
    return Math.round(value)
  }

  isDateBeforeToday(date: Date) {
    return new Date(date) < new Date()
  }

  isDateAfterToday(date: Date) {
    return new Date(date) >= new Date()
  }

  showRegisteredUsers() {
    this.viewMode = "showRegisteredUsers"
  }

  showPendingUsers() {
    this.viewMode = "showPendingUsers"
  }

  showCabins() {
    this.viewMode = "showCabins"
  }

  updateUser(userId: string) {
    this.userService.setSelectedUserId(userId)
    this.router.navigate(["profile"])
  }

  activateUser(userId: string) {
    this.userService.activateUser(userId).subscribe({
      next: (res) => {
        if (res.success) {
          alert(res.message)
          this.loadRegisteredUsers()
          this.loadPendingUsers()
        } else {
          alert(res.message)
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  deactivateUser(userId: string) {
    this.userService.deactivateUser(userId).subscribe({
      next: (res) => {
        if (res.success) {
          alert(res.message)
          this.loadRegisteredUsers()
          this.loadPendingUsers()
        } else {
          alert(res.message)
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  blockCabin(cabinId: string) {
    this.cabinService.blockCabin(cabinId).subscribe({
      next: (res) => {
        if (res.success) {
          alert(res.message)
          this.loadCabins()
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
