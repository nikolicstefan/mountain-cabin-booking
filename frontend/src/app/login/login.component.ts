import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../services/user.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  constructor(private userService: UserService, private router: Router) { }

  username: string = ""
  password: string = ""
  message: string = ""

  login() {
    this.userService.login(this.username, this.password).subscribe(
      data => {
        if (data) {
          if (data.type == "user") {
            this.router.navigate(["user"])
          } else {
            this.router.navigate(["admin"])
          }
        } else {
          this.message = "Invalid input"
        }
      }
    )
  }

}
