import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { User } from '../models/user';
import { UsersService } from '../services/users.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  constructor(private usersService: UsersService, private router: Router) { }

  user: User = new User()
  passwordConfirmation: string = ""

  uploadImage() {
    this.user.image = ""
  }

  register() {
    if (this.passwordConfirmation === this.user.password) {
      this.usersService.register(this.user, this.passwordConfirmation).subscribe((resp) => {
        if (resp.success) {
          alert(resp.message)
          this.router.navigate(["login"])
        } else if (resp.data) {
          let errors = [resp.message, ...resp.data].join('\n')
          alert(errors)
          this.user.password = ""
          this.passwordConfirmation = ""
        }
      })
    } else {
      alert("Password and password confirmation do not match.")
      this.user.password = ""
      this.passwordConfirmation = ""
    }
  }

}
