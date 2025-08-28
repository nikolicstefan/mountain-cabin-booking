import { AbstractControl, ValidationErrors } from "@angular/forms"

export function validatorImageTouristType(registerFormControl: AbstractControl): ValidationErrors | null {
  const typeControl = registerFormControl.get("type")
  const imageControl = registerFormControl.get("image")
  if (!typeControl || !imageControl) return null

  const type = typeControl.value
  const image = imageControl.value
  if (!type) return null

  if (type === "tourist" && image) {
    return {
      imageTouristType: true
    }
  } else {
    return null
  }
}
