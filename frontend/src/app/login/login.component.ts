import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UsersService } from '../services/users.service';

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

  isAdmin: boolean = false
  username: string = ""
  password: string = ""

  private checkUrl() {
    if (this.router.url === "/login/admin") {
      this.isAdmin = true
    } else {
      this.isAdmin = false
    }
  }

  login() {
    this.usersService.login(this.username, this.password, this.isAdmin).subscribe((resp) => {
      const user = resp.data
      if (resp.success && user) {
        if (user.type === "admin" && this.isAdmin === true) {
          this.router.navigate(["admin"])
        } else if (user.type === "host" && this.isAdmin === false) {
          this.router.navigate(["host"])
        } else if (user.type === "guest" && this.isAdmin === false) {
          this.router.navigate(["guest"])
        } else {
          alert(resp.message)
        }
      } else {
        alert(resp.message)
      }
    })
  }

}
