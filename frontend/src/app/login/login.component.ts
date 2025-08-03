import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UsersService } from '../services/users.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ ReactiveFormsModule, CommonModule ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {

  isAdmin: boolean = false
  loginForm!: FormGroup

  constructor(
    private formBuilder: FormBuilder,
    private usersService: UsersService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.checkUrl()
    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    })
  }

  private checkUrl() {
    if (this.router.url === "/login/admin") {
      this.isAdmin = true
    } else {
      this.isAdmin = false
    }
  }

  isInvalid(controlName: string): boolean {
    const control = this.loginForm.get(controlName)
    return control? control.touched && control.invalid : false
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
      this.usersService.login(username, password, this.isAdmin).subscribe((resp) => {
        const userData = resp.data
        if (resp.success && userData) {
          if (userData.type === "admin" && this.isAdmin === true) {
            this.router.navigate(["admin"])
          } else if (userData.type === "host" && this.isAdmin === false) {
            this.router.navigate(["host"])
          } else if (userData.type === "guest" && this.isAdmin === false) {
            this.router.navigate(["guest"])
          } else {
            alert(resp.message)
          }
        } else {
          alert(resp.message)
        }
        this.clearPassword()
      })
    }
  }

}
