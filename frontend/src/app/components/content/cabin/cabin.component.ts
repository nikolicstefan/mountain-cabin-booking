import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import * as L from 'leaflet';
import { CabinService } from '../../../services/cabin/cabin.service';
import { Cabin } from '../../../../../../shared/models/cabin';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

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
  selector: 'app-cabin',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule ],
  templateUrl: './cabin.component.html',
  styleUrl: './cabin.component.css'
})
export class CabinComponent implements OnInit {

  isUpdateCabin: boolean = false
  cabinId: string | null = null
  cabin: Cabin = new Cabin()

  showMap: boolean = false
  map!: L.Map

  constructor(
    private cabinService: CabinService,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.cabinId = this.route.snapshot.paramMap.get('cabin-id')
    this.loadCabin()
  }

  private loadCabin() {
    this.cabinService.getCabin(this.cabinId!).subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.cabin = res.payload
          if (this.cabin.coordinates.latitude && this.cabin.coordinates.longitude) {
            this.showMap = true
            setTimeout(() => {
              this.initMap(this.cabin.coordinates.latitude!, this.cabin.coordinates.longitude!)
            }, 50)
          } else {
            this.showMap = false
          }
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

  private initMap(latitude: number, longitude: number) {
    if (this.map) {
      this.map.off()
      this.map.remove()
    }

    this.map = L.map("map").setView([latitude, longitude], 13)

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    }).addTo(this.map)

    L.marker([latitude, longitude], {
      draggable: false
    }).addTo(this.map)
  }

}
