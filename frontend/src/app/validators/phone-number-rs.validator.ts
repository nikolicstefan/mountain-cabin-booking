import { AbstractControl, ValidationErrors } from "@angular/forms"
import parsePhoneNumberFromString from "libphonenumber-js"

export function validatorPhoneNumberRS(phoneControl: AbstractControl): ValidationErrors | null {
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
