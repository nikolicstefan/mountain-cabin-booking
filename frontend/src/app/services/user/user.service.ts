import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ServerResponse } from '../../../../../shared/types/server-response';
import { User } from '../../../../../shared/models/user'

@Injectable({
  providedIn: 'root'
})
export class UserService {

  url = "http://localhost:4000/user"

  constructor(private http: HttpClient) { }

  getTotalOwners() {
    return this.http.get<ServerResponse<number>>(`${this.url}/get-total-owners`)
  }

  getTotalTourists() {
    return this.http.get<ServerResponse<number>>(`${this.url}/get-total-tourists`)
  }

  getUser() {
    return this.http.get<ServerResponse<User>>(`${this.url}/get-user`, {
      withCredentials: true
    })
  }

}
