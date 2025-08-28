import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms"

export function validatorAllowedValues(allowedValues: string[]): ValidatorFn {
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
