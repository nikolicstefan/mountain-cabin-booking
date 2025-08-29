import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth/auth.service';
import { validatorAllowedValues } from '../../../validators/allowed-values.validator';
import { validatorPhoneNumberRS } from '../../../validators/phone-number-rs.validator';
import { validatorPasswordsMatch } from '../../../validators/passwords-match.validator';
import { validatorImageTouristType } from '../../../validators/image-tourist-type.validator';
import { utilIsInvalid, utilSelectSingleImage } from '../../../utils/auth.utils';
import { SelectedFile } from '../../../../../../shared/types/selected-file';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ ReactiveFormsModule, CommonModule ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit {

  registerForm!: FormGroup
  selectedImage: SelectedFile = {
    file: null
  }

  constructor(
    private authService: AuthService,
    private router: Router,
    private formBuilder: FormBuilder
  ) { }

  ngOnInit(): void {
    this.registerForm = this.formBuilder.group({
      type: ["", [
        Validators.required,
        validatorAllowedValues(["admin", "owner", "tourist"])
      ]],
      username: ["", [
        Validators.required,
        Validators.pattern(/^[A-Za-z0-9]*$/)
      ]],
      password: ["", [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(10),
        Validators.pattern(/^(?=[A-Za-z])/),
        Validators.pattern(/(?=.*[A-Z])/),
        Validators.pattern(/(?=.*[a-z].*[a-z].*[a-z])/),
        Validators.pattern(/(?=.*\d)/),
        Validators.pattern(/(?=.*[!-\/:-@\[-`{-~])/)
      ]],
      passwordConfirmation: ["", Validators.required],
      firstName: ["", Validators.required],
      lastName: ["", Validators.required],
      sex: ["", [
        Validators.required,
        validatorAllowedValues(["m", "f"])
      ]],
      address: ["", Validators.required],
      phone: ["", [
        Validators.required,
        validatorPhoneNumberRS
      ]],
      email: ["", [
        Validators.required,
        Validators.email
      ]],
      image: [null],
      creditCard: ["", [
        Validators.required,
        Validators.pattern(
          "^(300|301|302|303)\\d{12}$|" +
          "^(36|38)\\d{13}$|" +
          "^(51|52|53|54|55)\\d{14}$|" +
          "^(4539|4556|4916|4532|4929|4485|4716)\\d{12}$"
        )
      ]]
    }, {
      validators: [
        validatorPasswordsMatch("password", "passwordConfirmation"),
        validatorImageTouristType
      ]
    })
  }

  isInvalid(controlName: string): boolean {
    return utilIsInvalid(this.registerForm, controlName)
  }

  clearPasswords() {
    this.registerForm.patchValue({
      password: "",
      passwordConfirmation: ""
    })
  }

  selectImage(event: any) {
    utilSelectSingleImage(event, this.selectedImage)
  }

  register() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched()
      this.clearPasswords()
      return
    } else {
      const formData = new FormData()
      const { passwordConfirmation, ...user } = this.registerForm.value
      user.image = this.selectedImage.file? "selected" : ""

      formData.append("user", JSON.stringify(user))
      formData.append("passwordConfirmation", passwordConfirmation)

      if (this.selectedImage.file) {
        formData.append("image", this.selectedImage.file, this.selectedImage.file.name)
      }

      this.authService.register(formData).subscribe({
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
