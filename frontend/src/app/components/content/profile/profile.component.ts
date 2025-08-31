import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { AuthService } from '../../../services/auth/auth.service';
import { UserService } from '../../../services/user/user.service';
import { User } from '../../../../../../shared/models/user';
import { validatorPhoneNumberRS } from '../../../validators/phone-number-rs.validator';
import { utilIsInvalid, utilSelectSingleImage } from '../../../utils/auth.utils';
import { SelectedFile } from '../../../../../../shared/types/selected-file';
import { CurrentUser } from '../../../../../../shared/types/current-user';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit, OnDestroy {

  currentUser$: Observable<CurrentUser | null> = new Observable<CurrentUser | null>()
  selectedUserId$: Observable<string | null> = new Observable<string | null>()

  viewMode: "showProfile" | "updateProfile" = "showProfile"
  user: User = new User()

  updateUserForm!: FormGroup
  selectedImage: SelectedFile = {
    file: null
  }

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router,
    private formBuilder: FormBuilder
  ) { }

  ngOnInit(): void {
    this.currentUser$ = this.authService.currentUser$
    this.selectedUserId$ = this.userService.selectedUserId$

    this.authService.isCurrentUserLoaded$.subscribe({
      next: (isCurrentUserLoaded) => {
        if (isCurrentUserLoaded) {
          this.loadUser()
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  ngOnDestroy(): void {
    this.userService.clearSelectedUserId()
  }

  private loadUser() {
    this.currentUser$.subscribe({
      next: (currentUser) => {
        if (currentUser && (currentUser.type === "owner" || currentUser.type === "tourist")) {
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
        } else if (currentUser && currentUser.type === "admin") {
          this.userService.selectedUserId$.subscribe({
            next: (selectedUserId) => {
              if (selectedUserId) {
                this.userService.getSelectedUser(selectedUserId).subscribe({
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
            },
            error: (err) => {
              console.error(err)
            }
          })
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

  showProfile() {
    this.loadUser()
    // this.resetUpdateProfileForm() // called inside this.loadUser()
    this.viewMode = "showProfile"
  }

  updateProfile() {
    this.resetUpdateProfileForm()
    this.viewMode = "updateProfile"
  }

  changePassword() {
    this.router.navigate(["change-password"])
  }

  adminPage() {
    this.userService.clearSelectedUserId()
    this.router.navigate(["admin"])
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

      this.currentUser$.subscribe({
        next: (currentUser) => {
          if (this.viewMode === "updateProfile" && currentUser &&
          (currentUser.type === "owner" || currentUser.type === "tourist")) {
            this.authService.updateUser(formData).subscribe({
              next: (res) => {
                if (res.success) {
                  alert(res.message)
                  this.showProfile()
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
          } else if (this.viewMode === "updateProfile" && currentUser && currentUser.type === "admin") {
            this.userService.selectedUserId$.subscribe({
              next: (selectedUserId) => {
                if (selectedUserId) {
                  this.authService.updateSelectedUser(selectedUserId, formData).subscribe({
                    next: (res) => {
                      if (res.success) {
                        alert(res.message)
                        this.showProfile()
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
              },
              error: (err) => {
                console.error(err)
              }
            })
          }
        },
        error: (err) => {
          console.error(err)
        }
      })
    }
  }

}
