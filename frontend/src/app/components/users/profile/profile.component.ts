import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UserService } from '../../../services/user/user.service';
import { User } from '../../../../../../shared/models/user';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {

  user: User = new User()

  constructor(
    private userService: UserService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.userService.getUser().subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.user = res.payload
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  changePassword() {
    this.router.navigate(["auth/change-password"])
  }

}
