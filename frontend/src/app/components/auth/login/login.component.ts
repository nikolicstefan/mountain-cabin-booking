import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth/auth.service';
import { filter, take } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  isAdmin: boolean = false
  loginForm!: FormGroup

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.checkUrl()

    this.loginForm = this.formBuilder.group({
      username: ["", Validators.required],
      password: ["", Validators.required],
    })

    this.authService.currentUser$
      .pipe(
        filter((currentUser) => currentUser !== null),
        take(1)
      )
      .subscribe((currentUser) => {
        if (currentUser) {
          this.router.navigate([""])
        }
      })
  }

  private checkUrl() {
    if (this.router.url === "/admin/login") {
      this.isAdmin = true
    } else {
      this.isAdmin = false
    }
  }

  isInvalid(controlName: string): boolean {
    const control = this.loginForm.get(controlName)
    return control ? control.touched && control.invalid : false
  }

  clearPassword() {
    this.loginForm.get("password")!.setValue("")
  }

  login() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched()
      this.clearPassword()
      return
    } else {
      const { username, password } = this.loginForm.value
      this.authService.login(username, password, this.isAdmin).subscribe({
        next: (res) => {
          const currentUser = res.payload
          if (res.success && currentUser) {
            if (currentUser.type === "admin" && this.isAdmin === true) {
              this.router.navigate(["admin"])
            } else if (currentUser.type === "owner" && this.isAdmin === false) {
              this.router.navigate(["owner/profile"])
            } else if (currentUser.type === "tourist" && this.isAdmin === false) {
              this.router.navigate(["tourist/profile"])
            } else {
              alert(res.message)
            }
          } else {
            alert(res.message)
          }
          this.clearPassword()
        },
        error: (err) => {
          console.error(err)
          this.clearPassword()
        },
      })
    }
  }
}
