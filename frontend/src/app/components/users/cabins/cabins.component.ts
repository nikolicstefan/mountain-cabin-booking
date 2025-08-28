import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { debounceTime, Observable } from 'rxjs';
import { AuthService } from '../../../services/auth/auth.service';
import { CabinService } from '../../../services/cabin/cabin.service';
import { Cabin } from '../../../../../../shared/models/cabin';
import { CurrentUser } from '../../../../../../shared/types/current-user';

@Component({
  selector: 'app-cabins',
  standalone: true,
  imports: [ CommonModule, FormsModule, ReactiveFormsModule, RouterModule ],
  templateUrl: './cabins.component.html',
  styleUrl: './cabins.component.css'
})
export class CabinsComponent implements OnInit {

  currentUser$: Observable<CurrentUser | null> = new Observable<CurrentUser | null>()
  allCabins: Cabin[] = []
  cabins: Cabin[] = []
  sortField: "name" | "location" = "name"
  sortOrder: "asc" | "desc" = "asc"
  searchName: FormControl = new FormControl("")
  searchLocation: FormControl = new FormControl("")

  constructor(
    private authService: AuthService,
    private cabinService: CabinService
  ) { }

  ngOnInit(): void {
    this.currentUser$ = this.authService.currentUser$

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

    this.loadCabins()
  }

  private loadCabins() {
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
  }

  sort(field: "name" | "location") {
    if (this.sortField === field) {
      this.sortOrder = this.sortOrder === "asc"? "desc" : "asc"
    } else {
      this.sortField = field
      this.sortOrder = "asc"
    }

    this.cabins.sort((c1, c2) => {
      if (c1[this.sortField] < c2[this.sortField]) {
        return this.sortOrder === "asc"? -1 : 1
      } else if (c1[this.sortField] > c2[this.sortField]) {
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

}
