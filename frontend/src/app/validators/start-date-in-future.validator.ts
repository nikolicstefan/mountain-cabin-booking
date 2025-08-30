import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";

export const validatorStartDateInFuture: ValidatorFn = (startDateControl: AbstractControl): ValidationErrors | null => {
  const startDateVal = startDateControl.value
  if (!startDateVal) return null

  const startDate = new Date(startDateVal)
  const now = new Date()
  if (startDate <= now) {
    return {
      startDateInFuture: true
    }
  } else {
    return null
  }
}
