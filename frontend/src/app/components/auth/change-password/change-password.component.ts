import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { AuthService } from '../../../services/auth/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter, take } from 'rxjs';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [ ReactiveFormsModule, CommonModule ],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.css'
})
export class ChangePasswordComponent implements OnInit {

  changePasswordForm!: FormGroup

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.authService.currentUser$.pipe(
      take(1)
    ).subscribe((currentUser) => {
      if (!currentUser) {
        this.router.navigate(["auth/login"])
      }
    })

    this.changePasswordForm = this.formBuilder.group({
      oldPassword: ["", Validators.required],
      newPassword: ["", [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(10),
        Validators.pattern(/^(?=[A-Za-z])/),
        Validators.pattern(/(?=.*[A-Z])/),
        Validators.pattern(/(?=.*[a-z].*[a-z].*[a-z])/),
        Validators.pattern(/(?=.*\d)/),
        Validators.pattern(/(?=.*[!-\/:-@\[-`{-~])/)
      ]],
      newPasswordConfirmation: ["", Validators.required]
    }, {
      validators: [
        this.validatorPasswordsMatch
      ]
    })
  }

  private validatorPasswordsMatch(registerFormControl: AbstractControl): ValidationErrors | null {
    const newPasswordControl = registerFormControl.get("newPassword")
    const newPasswordConfirmationControl = registerFormControl.get("newPasswordConfirmation")
    if (!newPasswordControl || !newPasswordConfirmationControl) return null

    const newPassword = newPasswordControl.value
    const newPasswordConfirmation = newPasswordConfirmationControl.value
    if (!newPassword || !newPasswordConfirmation) return null

    if (newPassword !== newPasswordConfirmation) {
      newPasswordConfirmationControl.setErrors({
        passwordsMatch: true
      })
      return {
        passwordsMatch: true
      }
    } else {
      if (newPasswordConfirmationControl.hasError("passwordsMatch")) {
        const errors = newPasswordConfirmationControl.errors
        if (errors) {
          delete errors["passwordsMatch"]
          if (Object.keys(errors).length === 0) {
            newPasswordConfirmationControl.setErrors(null)
          } else {
            newPasswordConfirmationControl.setErrors(errors)
          }
        }
      }
      return null
    }
  }

  isInvalid(controlName: string): boolean {
    const control = this.changePasswordForm.get(controlName)
    return control? control.touched && control.invalid : false
  }

  clearPasswords() {
    this.changePasswordForm.patchValue({
      oldPassword: "",
      newPassword: "",
      newPasswordConfirmation: ""
    })
  }

  changePassword() {
    if (this.changePasswordForm.invalid) {
      this.changePasswordForm.markAllAsTouched()
      this.clearPasswords()
      return
    } else {
      const { oldPassword, newPassword, newPasswordConfirmation } = this.changePasswordForm.value
      this.authService.changePassword(oldPassword, newPassword, newPasswordConfirmation).subscribe({
        next: (res) => {
          if (res.success) {
            alert(res.message)
            this.router.navigate(["auth/login"])
            return
          } else if (res.payload) {
            let errors = [res.message, ...res.payload].join('\n')
            alert(errors)
          } else {
            alert(res.message)
          }
          this.clearPasswords()
        },
        error: (err) => {
          console.error(err)
          this.clearPasswords()
        }
      })
    }
  }

}
