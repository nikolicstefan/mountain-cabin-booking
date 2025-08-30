import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";

export function validatorStartDateBeforeEndDate(startDateValControlName: string, endDateValControlName: string): ValidatorFn {
  return (addReservationFormControl: AbstractControl): ValidationErrors | null => {
    const startDateValControl = addReservationFormControl.get(startDateValControlName)
    const endDateValControl = addReservationFormControl.get(endDateValControlName)
    if (!startDateValControl || !endDateValControl) return null

    const startDateVal = startDateValControl.value
    const endDateVal = endDateValControl.value
    if (!startDateVal || !endDateVal) return null

    const startDate = new Date(startDateVal)
    const endDate = new Date(endDateVal)
    if (startDate >= endDate) {
      return {
        startDateBeforeEndDate: true
      }
    } else {
      return null
    }
  }
}
