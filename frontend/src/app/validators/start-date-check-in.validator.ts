import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";

export const validatorStartDateCheckIn: ValidatorFn = (startDateControl: AbstractControl): ValidationErrors | null => {
  const startDateVal = startDateControl.value
  if (!startDateVal) return null

  const startDate = new Date(startDateVal)
  if (startDate.getHours() < 14) {
    return {
      startDateCheckIn: true
    }
  } else {
    return null
  }
}
