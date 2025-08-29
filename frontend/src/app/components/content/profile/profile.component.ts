import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../services/auth/auth.service';
import { UserService } from '../../../services/user/user.service';
import { User } from '../../../../../../shared/models/user';
import { validatorPhoneNumberRS } from '../../../validators/phone-number-rs.validator';
import { utilIsInvalid, utilSelectSingleImage } from '../../../utils/auth.utils';
import { SelectedFile } from '../../../../../../shared/types/selected-file';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {

  viewMode: "showProfile" | "updateProfile" = "showProfile"
  user: User = new User()

  updateUserForm!: FormGroup
  selectedImage: SelectedFile = {
    file: null
  }

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router,
    private formBuilder: FormBuilder
  ) { }

  ngOnInit(): void {
    this.loadUser()
  }

  private loadUser() {
    this.userService.getUser().subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.user = res.payload
          this.resetUpdateProfileForm()
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  private resetUpdateProfileForm() {
    this.updateUserForm = this.formBuilder.group({
      firstName: [this.user.firstName],
      lastName: [this.user.lastName],
      address: [this.user.address],
      phone: [this.user.phone, validatorPhoneNumberRS],
      email: [this.user.email, Validators.email],
      image: [null],
      creditCard: [this.user.creditCard, Validators.pattern(
        "^(300|301|302|303)\\d{12}$|" +
        "^(36|38)\\d{13}$|" +
        "^(51|52|53|54|55)\\d{14}$|" +
        "^(4539|4556|4916|4532|4929|4485|4716)\\d{12}$"
      )]
    })

    this.selectedImage = {
      file: null
    }
  }

  isInvalid(controlName: string): boolean {
    return utilIsInvalid(this.updateUserForm, controlName)
  }

  selectImage(event: any) {
    utilSelectSingleImage(event, this.selectedImage)
  }

  changePassword() {
    this.router.navigate(["auth/change-password"])
  }

  updateProfile() {
    this.resetUpdateProfileForm()
    this.viewMode = "updateProfile"
  }

  showProfile() {
    this.loadUser()
    this.resetUpdateProfileForm()
    this.viewMode = "showProfile"
  }

  updateUser() {
    if (this.updateUserForm.invalid) {
      this.updateUserForm.markAllAsTouched()
      return
    } else {
      const formData = new FormData()
      const user = new User(this.updateUserForm.value)
      user.image = this.selectedImage.file? "selected" : ""

      formData.append("user", JSON.stringify(user))

      if (this.selectedImage.file) {
        formData.append("image", this.selectedImage.file, this.selectedImage.file.name)
      }

      this.authService.updateUser(formData).subscribe({
        next: (res) => {
          if (res.success) {
            alert(res.message)
            this.loadUser()
            this.resetUpdateProfileForm()
            this.viewMode = "showProfile"
          } else if (res.payload) {
            let errors = [res.message, ...res.payload].join('\n')
            alert(errors)
          } else {
            alert(res.message)
          }
        },
        error: (err) => {
          console.error(err)
        }
      })
    }
  }

}
