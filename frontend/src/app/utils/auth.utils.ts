import { FormGroup } from '@angular/forms'
import { SelectedFile } from '../../../../shared/types/selected-file'
import { SelectedFiles } from '../../../../shared/types/selected-files'

export function utilIsInvalid(form: FormGroup, controlName: string): boolean {
  const control = form.get(controlName)
  return control? control.touched && control.invalid : false
}

function utilClearEvent(event: any) {
  event.target.value = ""
}

function utilImageAllowedTypesValidator(file: File) {
  const allowedTypes = ["image/jpeg", "image/png"]
  if (!allowedTypes.includes(file.type)) {
    alert("Only JPG and PNG formats are allowed.")
    return false
  }
  return true
}

async function utilImageDimensionsValidator(file: File, event: any, selectedImage: SelectedFile) {
  const img = new Image()
  img.onload = () => {
    const width = img.width
    const height = img.height
    if (width < 100 || height < 100 || width > 300 || height > 300) {
      alert("Image dimensions must be between 100 x 100 px and 300 x 300 px.")
      utilClearEvent(event)
      return
    }

    selectedImage.file = file
  }

  const fileReader = new FileReader()
  fileReader.onload = (e) => {
    img.src = e.target?.result as string
  }

  fileReader.readAsDataURL(file)
}

export async function utilSelectSingleImage(event: any, selectedImage: SelectedFile) {
  selectedImage.file = null

  const file = event.target.files[0]
  if (!file) {
    utilClearEvent(event)
    return
  }

  if (!utilImageAllowedTypesValidator(file)) {
    utilClearEvent(event)
    return
  }

  await utilImageDimensionsValidator(file, event, selectedImage)
}

export async function utilSelectMultipleImages(event: any, selectedImages: SelectedFiles) {
  selectedImages.files = null

  const files = event.target.files
  if (!files || files.length === 0) {
    utilClearEvent(event)
    return
  }

  for (const file of files) {
    if (!utilImageAllowedTypesValidator(file)) {
      utilClearEvent(event)
      return
    }
  }

  selectedImages.files = Array.from(files)
}
