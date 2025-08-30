import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";

export const validatorEndDateCheckOut: ValidatorFn = (endDateControl: AbstractControl): ValidationErrors | null => {
  const endDateVal = endDateControl.value
  if (!endDateVal) return null

  const endDate = new Date(endDateVal)
  if (endDate.getHours() >= 10) {
    return {
      endDateCheckOut: true
    }
  } else {
    return null
  }
}
