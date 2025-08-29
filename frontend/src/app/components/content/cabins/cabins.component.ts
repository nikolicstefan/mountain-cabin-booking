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

  isAddNewCabin: boolean = false
  currentUser$: Observable<CurrentUser | null> = new Observable<CurrentUser | null>()
  allCabins: Cabin[] = []
  cabins: Cabin[] = []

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

  addNewCabinForm!: FormGroup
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

    this.authService.isCurrentUserLoaded$.subscribe((isCurrentUserLoaded) => {
      if (isCurrentUserLoaded) {
        this.loadCabins()
      }
    })

    this.searchInit()
    this.loadCabins()
    this.clearAddNewCabin()
  }

  private loadCabins() {
    this.currentUser$.subscribe((currentUser) => {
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
        this.cabinService.getMyCabins().subscribe({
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
    })
  }

  private searchInit() {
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

  private mapInit(){
    if (this.map) {
      this.map.off()
      this.map.remove()
    }

    this.marker = undefined

    this.map = L.map("map").setView([44.8716, 20.4569], 7) // Belgrade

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

  private clearAddNewCabin() {
    this.addNewCabinForm = this.formBuilder.group({
      name: [""],
      location: [""],
      services: [""],
      summerPrice: [null], // price.summer
      winterPrice: [null], // price.winter
      phone: ["", validatorPhoneNumberRS],
      images: [[]]
    })

    this.selectedImages = {
      files: null
    }
    this.selectedCoordinates = {
      latitude: null,
      longitude: null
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
    return utilIsInvalid(this.addNewCabinForm, controlName)
  }

  selectImages(event: any) {
    utilSelectMultipleImages(event, this.selectedImages)
  }

  addNewCabin() {
    this.clearAddNewCabin()
    this.isAddNewCabin = true
    setTimeout(() => {
      this.mapInit()
    }, 0)
  }

  showCabins() {
    this.loadCabins()
    this.clearAddNewCabin()
    this.isAddNewCabin = false
  }

  addCabin() {
    if (this.addNewCabinForm.invalid) {
      this.addNewCabinForm.markAllAsTouched()
      // something else?
      return
    } else {
      const formData = new FormData()
      const cabin = new Cabin(this.addNewCabinForm.value)

      cabin.price = {
        summer: this.addNewCabinForm.get("summerPrice")?.value,
        winter: this.addNewCabinForm.get("winterPrice")?.value
      }
      cabin.coordinates = this.selectedCoordinates
      cabin.images = this.selectedImages.files? ["selected"] : []
      console.log(cabin.images)
      console.log(cabin.images[0])
      console.log(this.selectedImages.files)

      formData.append("cabin", JSON.stringify(cabin))

      if (this.selectedImages.files) {
        for (const file of this.selectedImages.files) {
          formData.append("images", file, file.name)
        }
      }

      this.cabinService.addCabin(formData).subscribe({
        next: (res) => {
          if (res.success) {
            alert(res.message)
            this.loadCabins()
            this.clearAddNewCabin()
            this.isAddNewCabin = false
            return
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
