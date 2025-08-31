import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ServerResponse } from '../../../../../shared/types/server-response';
import { Cabin } from '../../../../../shared/models/cabin';
import { Review } from '../../../../../shared/models/reservation';

@Injectable({
  providedIn: 'root'
})
export class CabinService {

  url = "http://localhost:4000/cabin"

  constructor(private http: HttpClient) { }

  getTotalCabins() {
    return this.http.get<ServerResponse<number>>(`${this.url}/get-total-cabins`)
  }

  getAllCabins() {
    return this.http.get<ServerResponse<Cabin[]>>(`${this.url}/get-all-cabins`)
  }

  getOwnerCabins() {
    return this.http.get<ServerResponse<Cabin[]>>(`${this.url}/get-owner-cabins`, {
      withCredentials: true
    })
  }

  getAdminCabins() {
    return this.http.get<ServerResponse<Cabin[]>>(`${this.url}/get-admin-cabins`, {
      withCredentials: true
    })
  }

  getCabin(cabinId: string) {
    return this.http.get<ServerResponse<Cabin>>(`${this.url}/get-cabin/${cabinId}`, {
      withCredentials: true
    })
  }

  getCabinReviews(cabinId: string) {
    return this.http.get<ServerResponse<Review[]>>(`${this.url}/get-cabin-reviews/${cabinId}`, {
      withCredentials: true
    })
  }

  addCabin(formData: FormData) {
    const payload = formData
    return this.http.post<ServerResponse<string[]>>(`${this.url}/add-cabin`, payload, {
      withCredentials: true
    })
  }

  updateCabin(cabinId: string, formData: FormData) {
    const payload = formData
    return this.http.post<ServerResponse<string[]>>(`${this.url}/update-cabin/${cabinId}`, payload, {
      withCredentials: true
    })
  }

  deleteCabin(cabinId: string) {
    return this.http.get<ServerResponse<null>>(`${this.url}/delete-cabin/${cabinId}`, {
      withCredentials: true
    })
  }

  blockCabin(cabinId: string) {
    return this.http.get<ServerResponse<null>>(`${this.url}/block-cabin/${cabinId}`, {
      withCredentials: true
    })
  }

}
