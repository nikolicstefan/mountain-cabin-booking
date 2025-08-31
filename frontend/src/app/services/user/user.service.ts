import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ServerResponse } from '../../../../../shared/types/server-response';
import { User } from '../../../../../shared/models/user'

@Injectable({
  providedIn: 'root'
})
export class UserService {

  url = "http://localhost:4000/user"

  private readonly storageKey = "selectedUserId"

  private selectedUserIdSubject = new BehaviorSubject<string | null>(
    sessionStorage.getItem(this.storageKey)
  )
  selectedUserId$ = this.selectedUserIdSubject.asObservable()

  constructor(private http: HttpClient) { }

  setSelectedUserId(userId: string) {
    sessionStorage.setItem(this.storageKey, userId)
    this.selectedUserIdSubject.next(userId)
  }

  clearSelectedUserId() {
    sessionStorage.removeItem(this.storageKey)
    this.selectedUserIdSubject.next(null)
  }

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

  getSelectedUser(userId: string) {
    return this.http.get<ServerResponse<User>>(`${this.url}/get-selected-user/${userId}`, {
      withCredentials: true
    })
  }

  getAllRegisteredUsers() {
    return this.http.get<ServerResponse<User[]>>(`${this.url}/get-all-registered-users`, {
      withCredentials: true
    })
  }

  getAllPendingUsers() {
    return this.http.get<ServerResponse<User[]>>(`${this.url}/get-all-pending-users`, {
      withCredentials: true
    })
  }

  activateUser(userId: string) {
    return this.http.get<ServerResponse<null>>(`${this.url}/activate-user/${userId}`, {
      withCredentials: true
    })
  }

  deactivateUser(userId: string) {
    return this.http.get<ServerResponse<null>>(`${this.url}/deactivate-user/${userId}`, {
      withCredentials: true
    })
  }

}
