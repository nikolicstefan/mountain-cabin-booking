import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UsersService } from '../services/users.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {

  constructor(private usersService: UsersService, private router: Router) { }

  ngOnInit(): void {
    this.checkUrl()
  }

  url: string = ""
  isAdmin: boolean = false
  username: string = ""
  password: string = ""
  message: string = ""

  private checkUrl() {
    this.url = this.router.url
    if (this.url === "/login/admin") {
      this.isAdmin = true
    } else {
      this.isAdmin = false
    }
  }

  login() {
    this.usersService.login(this.username, this.password).subscribe((resp) => {
        if (resp) {
          if (resp.type === "admin" && this.isAdmin === true) {
            this.router.navigate(["admin"])
          } else if (resp.type === "host" && this.isAdmin === false) {
            this.router.navigate(["host"])
          } else if (resp.type === "guest" && this.isAdmin === false) {
            this.router.navigate(["guest"])
          } else {
            this.message = "Wrong form submitted"
          }
        } else {
          this.message = "Invalid input"
        }
      }
    )
  }

}
