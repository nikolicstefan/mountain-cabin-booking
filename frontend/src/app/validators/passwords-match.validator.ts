import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms"

export function validatorPasswordsMatch(password1ControlName: string, password2ControlName: string): ValidatorFn {
  return (registerFormControl: AbstractControl): ValidationErrors | null => {
    const password1Control = registerFormControl.get(password1ControlName)
    const password2Control = registerFormControl.get(password2ControlName)
    if (!password1Control || !password2Control) return null

    const password1 = password1Control.value
    const password2 = password2Control.value
    if (!password1 || !password2) return null

    if (password1 !== password2) {
      password2Control.setErrors({
        passwordsMatch: true
      })
      return {
        passwordsMatch: true
      }
    } else {
      if (password2Control.hasError("passwordsMatch")) {
        const errors = password2Control.errors
        if (errors) {
          delete errors["passwordsMatch"]
          if (Object.keys(errors).length === 0) {
            password2Control.setErrors(null)
          } else {
            password2Control.setErrors(errors)
          }
        }
      }
      return null
    }
  }
}
