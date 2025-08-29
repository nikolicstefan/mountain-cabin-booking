import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth/auth.service';
import { validatorPasswordsMatch } from '../../../validators/passwords-match.validator';
import { utilIsInvalid } from '../../../utils/auth.utils';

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
    private authService: AuthService,
    private router: Router,
    private formBuilder: FormBuilder
  ) { }

  ngOnInit(): void {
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
        validatorPasswordsMatch("newPassword", "newPasswordConfirmation")
      ]
    })
  }

  isInvalid(controlName: string): boolean {
    return utilIsInvalid(this.changePasswordForm, controlName)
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
