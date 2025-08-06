import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ValidationErrors, ValidatorFn, Validators } from '@angular/forms'
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { User } from '../models/user';
import { UsersService } from '../services/users.service';
import parsePhoneNumberFromString from 'libphonenumber-js';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ ReactiveFormsModule, CommonModule ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit {

  registerForm!: FormGroup

  constructor(
    private formBuilder: FormBuilder,
    private usersService: UsersService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.registerForm = this.formBuilder.group({
      type: ["guest", [
        Validators.required,
        this.validatorAllowedValues(["admin", "host", "guest"])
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
      sex: ["m", [
        Validators.required,
        this.validatorAllowedValues(["m", "f"])
      ]],
      address: ["", Validators.required],
      phone: ["", [
        Validators.required,
        this.validatorPhoneNumberRS
      ]],
      email: ["", [
        Validators.required,
        Validators.email
      ]],
      image: [""],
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
        this.validatorPasswordsMatch,
        this.validatorImageGuestType
      ]
    })
  }

  private validatorAllowedValues(allowedValues: string[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value
      if (!value) return null

      if (allowedValues.includes(value)) {
        return null
      } else {
        return {
          allowedValues: true
        }
      }
    }
  }

  private validatorPhoneNumberRS(phoneControl: AbstractControl): ValidationErrors | null {
    const phone = phoneControl.value
    if (!phone) return null

    const phoneParsed = parsePhoneNumberFromString(phone, "RS")
    if (phoneParsed && phoneParsed.isValid()) {
      return null
    } else {
      return {
        phoneNumberRS: true
      }
    }
  }

  private validatorPasswordsMatch(registerFormControl: AbstractControl): ValidationErrors | null {
    const passwordControl = registerFormControl.get("password")
    const passwordConfirmationControl = registerFormControl.get("passwordConfirmation")
    if (!passwordControl || !passwordConfirmationControl) return null

    const password = passwordControl.value
    const passwordConfirmation = passwordConfirmationControl.value
    if (!password || !passwordConfirmation) return null

    if (password !== passwordConfirmation) {
      passwordConfirmationControl.setErrors({
        passwordsMatch: true
      })
      return {
        passwordsMatch: true
      }
    } else {
      if (passwordConfirmationControl.hasError("passwordsMatch")) {
        const errors = passwordConfirmationControl.errors
        if (errors) {
          delete errors["passwordsMatch"]
          if (Object.keys(errors).length === 0) {
            passwordConfirmationControl.setErrors(null)
          } else {
            passwordConfirmationControl.setErrors(errors)
          }
        }
      }
      return null
    }
  }

  validatorImageGuestType(registerFormControl: AbstractControl): ValidationErrors | null {
    const typeControl = registerFormControl.get("type")
    const imageControl = registerFormControl.get("image")
    if (!typeControl || !imageControl) return null

    const type = typeControl.value
    const image = imageControl.value
    if (!type) return null

    if (type === "guest" && image) {
      return {
        imageGuestType: true
      }
    } else {
      return null
    }
  }

  isInvalid(controlName: string): boolean {
    const control = this.registerForm.get(controlName)
    return control? control.touched && control.invalid : false
  }

  clearPasswords() {
    this.registerForm.patchValue({
      password: "",
      passwordConfirmation: ""
    })
  }

  clearEvent(event: any) {
    event.target.value = ""
  }

  clearImage() {
    this.registerForm.get("image")!.setValue("")
  }

  uploadImage(event: any) {
    const image = this.registerForm.get("image")!.value
    if (image) {
      this.usersService.deleteImage(image).subscribe((res) => {
        if (!res.success) {
          alert(res.message)
        }
      })
    }

    const file = event.target.files[0]
    if (!file) {
      this.clearEvent(event)
      this.clearImage()
      return
    }

    const allowedTypes = ["image/jpeg", "image/png"]
    if (!allowedTypes.includes(file.type)) {
      alert("Only JPG and PNG formats are allowed.")
      this.clearEvent(event)
      this.clearImage()
      return
    }

    const img = new Image()
    img.onload = () => {
      const width = img.width
      const height = img.height
      if (width < 100 || height < 100 || width > 300 || height > 300) {
        alert("Image dimensions must be between 100 x 100 px and 300 x 300 px.")
        this.clearEvent(event)
        this.clearImage()
        return
      }

      const formData = new FormData()
      formData.append("image", file, file.name)
      this.usersService.uploadImage(formData).subscribe((res) => {
        if (res.success) {
          this.registerForm.get("image")!.setValue(res.data)
        } else {
          alert(res.message)
          this.clearEvent(event)
          this.clearImage()
          this.clearPasswords()
        }
      })
    }

    const fileReader = new FileReader()
    fileReader.onload = (e) => {
      img.src = e.target?.result as string
    }

    fileReader.readAsDataURL(file)
  }

  register() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched()
      this.clearPasswords()
      return
    } else {
      const user = new User(this.registerForm.value)
      const passwordConfirmation = this.registerForm.get("passwordConfirmation")!.value
      this.usersService.register(user, passwordConfirmation).subscribe((res) => {
        if (res.success) {
          alert(res.message)
          this.router.navigate(["login"])
          return
        } else if (res.data) {
          let errors = [res.message, ...res.data].join('\n')
          alert(errors)
        } else {
          alert(res.message)
        }
        this.clearPasswords()
      })
    }
  }

}
