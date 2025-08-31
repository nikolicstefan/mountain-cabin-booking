import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { debounceTime, Observable } from 'rxjs';
import * as L from 'leaflet';
import { AuthService } from '../../../services/auth/auth.service';
import { CabinService } from '../../../services/cabin/cabin.service';
import { validatorPhoneNumberRS } from '../../../validators/phone-number-rs.validator';
import { utilIsInvalid, utilSelectMultipleImages } from '../../../utils/auth.utils';
import { Cabin } from '../../../../../../shared/models/cabin';
import { CurrentUser } from '../../../../../../shared/types/current-user';
import { SelectedFiles } from '../../../../../../shared/types/selected-files';
import { SelectedCoordinates } from '../../../../../../shared/types/selected-coordinates'

const iconRetinaUrl = "assets/leaflet/marker-icon-2x.png"
const iconUrl = "assets/leaflet/marker-icon.png"
const shadowUrl = "assets/leaflet/marker-shadow.png"

const defaultIcon = L.icon({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

L.Marker.prototype.options.icon = defaultIcon

@Component({
  selector: 'app-cabins',
  standalone: true,
  imports: [ CommonModule, FormsModule, ReactiveFormsModule, RouterModule ],
  templateUrl: './cabins.component.html',
  styleUrl: './cabins.component.css'
})
export class CabinsComponent implements OnInit {

  currentUser$: Observable<CurrentUser | null> = new Observable<CurrentUser | null>()

  viewMode: "showCabins" | "addNewCabin" | "updateCabinInfo" = "showCabins"
  allCabins: Cabin[] = []
  cabins: Cabin[] = []
  cabin: Cabin = new Cabin()

  sortField: "name" | "location" | null = null
  sortOrder: "asc" | "desc" | null = null
  searchName: FormControl = new FormControl("")
  searchLocation: FormControl = new FormControl("")

  map!: L.Map
  marker!: L.Marker | undefined
  selectedCoordinates: SelectedCoordinates = {
    latitude: null,
    longitude: null
  }

  addUpdateCabinForm!: FormGroup
  selectedImages: SelectedFiles = {
    files: null
  }

  constructor(
    private authService: AuthService,
    private cabinService: CabinService,
    private formBuilder: FormBuilder
  ) { }

  ngOnInit(): void {
    this.currentUser$ = this.authService.currentUser$

    this.authService.isCurrentUserLoaded$.subscribe({
      next: (isCurrentUserLoaded) => {
        if (isCurrentUserLoaded) {
          this.loadCabins()
        }
      },
      error: (err) => {
        console.error(err)
      }
    })

    this.initSearch()
    this.resetAddCabinForm()
  }

  private loadCabins() {
    this.currentUser$.subscribe({
      next: (currentUser) => {
        if (!currentUser || currentUser.type === "tourist") {
          this.cabinService.getAllCabins().subscribe({
            next: (res) => {
              if (res.success && res.payload) {
                this.allCabins = res.payload
                this.cabins = [...this.allCabins]
              }
            },
            error: (err) => {
              console.error(err)
            }
          })
        } else if (currentUser.type === "owner") {
          this.cabinService.getOwnerCabins().subscribe({
            next: (res) => {
              if (res.success && res.payload) {
                this.allCabins = res.payload
                this.cabins = [...this.allCabins]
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

  private loadCurrentCabin(cabinId: string) {
    this.cabinService.getCabin(cabinId).subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.cabin = res.payload
          this.resetUpdateCabinForm()
          this.initMap(this.cabin.coordinates.latitude, this.cabin.coordinates.longitude)
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  private initSearch() {
    this.searchName.valueChanges.pipe(
      debounceTime(300)
    ).subscribe(
      (value) => {
        this.search()
      }
    )
    this.searchLocation.valueChanges.pipe(
      debounceTime(300)
    ).subscribe(
      (value) => {
        this.search()
      }
    )
  }

  private initMap(latitude: number | null, longitude: number | null){
    if (this.map) {
      this.map.off()
      this.map.remove()
    }

    this.marker = undefined

    if (latitude && longitude) {
      this.map = L.map("map").setView([latitude, longitude], 13) // cabin.coordinates
      this.selectedCoordinates = { latitude, longitude }
      this.marker = L.marker([latitude, longitude], {
        draggable: false
      }).addTo(this.map)
    } else {
      this.map = L.map("map").setView([44.8716, 20.4569], 7) // Belgrade
    }

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(this.map)

    this.map.on("click", (event: L.LeafletMouseEvent) => {
      const { lat, lng } = event.latlng
      if (this.marker) {
        this.marker.setLatLng([lat, lng])
      } else {
        this.marker = L.marker([lat, lng], {
          draggable: true
        }).addTo(this.map)
      }
      this.selectedCoordinates = {
        latitude: lat,
        longitude: lng
      }
    })
  }

  private resetAddCabinForm() {
    this.addUpdateCabinForm = this.formBuilder.group({
      name: ["", Validators.required],
      location: [""],
      services: [""],
      summerPrice: [null], // price.summer
      winterPrice: [null], // price.winter
      phone: ["", validatorPhoneNumberRS]
    })

    this.selectedImages = {
      files: null
    }

    this.selectedCoordinates = {
      latitude: null,
      longitude: null
    }
  }

  private resetUpdateCabinForm() {
    this.addUpdateCabinForm = this.formBuilder.group({
      name: [this.cabin.name],
      location: [this.cabin.location],
      services: [this.cabin.services],
      summerPrice: [this.cabin.price.summer], // price.summer
      winterPrice: [this.cabin.price.winter], // price.winter
      phone: [this.cabin.phone, validatorPhoneNumberRS]
    })

    this.selectedImages = {
      files: null
    }

    this.selectedCoordinates = {
      latitude: this.cabin.coordinates.latitude,
      longitude: this.cabin.coordinates.longitude
    }
  }

  sort(field: "name" | "location") {
    if (this.sortField === field) {
      this.sortOrder = this.sortOrder === "asc"? "desc" : "asc"
    } else {
      this.sortField = field
      this.sortOrder = "asc"
    }

    this.cabins.sort((c1, c2) => {
      const val1 = c1[this.sortField!].toLowerCase()
      const val2 = c2[this.sortField!].toLowerCase()
      if (val1 < val2) {
        return this.sortOrder === "asc"? -1 : 1
      } else if (val1 > val2) {
        return this.sortOrder === "asc"? 1 : -1
      }
      return 0
    })
  }

  search() {
    this.cabins = this.allCabins.filter(cabin =>
      (this.searchName.value && cabin.name.toLowerCase().includes(this.searchName.value.toLowerCase())) ||
      (this.searchLocation.value && cabin.location.toLowerCase().includes(this.searchLocation.value.toLowerCase())) ||
      (!this.searchName.value && !this.searchLocation.value)
      // (!this.searchName.value || cabin.name.toLowerCase().includes(this.searchName.value.toLowerCase())) &&
      // (!this.searchLocation.value || cabin.location.toLowerCase().includes(this.searchLocation.value.toLowerCase()))
    )
  }

  round(value: number) {
    return Math.round(value)
  }

  isInvalid(controlName: string): boolean {
    return utilIsInvalid(this.addUpdateCabinForm, controlName)
  }

  selectImages(event: any) {
    utilSelectMultipleImages(event, this.selectedImages)
  }

  showCabins() {
    this.loadCabins()
    this.viewMode = "showCabins"
  }

  addNewCabin() {
    this.resetAddCabinForm()
    setTimeout(() => {
      this.initMap(null, null)
    }, 0)
    this.viewMode = "addNewCabin"
  }

  updateCabinInfo(cabinId: string) {
    this.loadCurrentCabin(cabinId)
    // called inside this.loadCurrentCabin(cabinId):
    // this.resetUpdateCabinForm()
    // this.initMap(this.cabin.coordinates.latitude, this.cabin.coordinates.longitude)
    this.viewMode = "updateCabinInfo"
  }

  deleteCabin(cabinId: string) {
    if (confirm("Are you sure you want to delete this cabin?")) {
      this.cabinService.deleteCabin(cabinId).subscribe({
        next: (res) => {
          if (res.success) {
            alert(res.message)
            this.loadCabins()
          } else {
            alert(res.message)
          }
        },
        error: (err) => {
          console.error(err)
        }
      })
    }
  }

  addUpdateCabin() {
    if (this.addUpdateCabinForm.invalid) {
      this.addUpdateCabinForm.markAllAsTouched()
      return
    } else {
      const formData = new FormData()
      const cabin = new Cabin(this.addUpdateCabinForm.value)

      cabin.price = {
        summer: this.addUpdateCabinForm.get("summerPrice")?.value,
        winter: this.addUpdateCabinForm.get("winterPrice")?.value
      }
      cabin.coordinates = this.selectedCoordinates
      cabin.images = this.selectedImages.files? ["selected"] : []

      formData.append("cabin", JSON.stringify(cabin))

      if (this.selectedImages.files) {
        for (const file of this.selectedImages.files) {
          formData.append("images", file, file.name)
        }
      }

      if (this.viewMode === "addNewCabin") {
        this.cabinService.addCabin(formData).subscribe({
          next: (res) => {
            if (res.success) {
              alert(res.message)
              this.showCabins()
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
      } else if (this.viewMode === "updateCabinInfo") {
        this.cabinService.updateCabin(this.cabin._id!, formData).subscribe({
          next: (res) => {
            if (res.success) {
              alert(res.message)
              this.cabin = new Cabin()
              this.showCabins()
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
    }
  }

}
