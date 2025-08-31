import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, tap, throwError } from 'rxjs';
import { ServerResponse } from '../../../../../shared/types/server-response';
import { CurrentUser } from '../../../../../shared/types/current-user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  url = "http://localhost:4000/auth"

  private currentUserSubject = new BehaviorSubject<CurrentUser | null>(null)
  currentUser$ = this.currentUserSubject.asObservable()

  private isCurrentUserLoadedSubject = new BehaviorSubject<boolean>(false)
  isCurrentUserLoaded$ = this.isCurrentUserLoadedSubject.asObservable()

  constructor(private http: HttpClient) { }

  loadCurrentUser() {
    return this.http.get<ServerResponse<CurrentUser>>(`${this.url}/load-current-user`, {
      withCredentials: true
    }).subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.currentUserSubject.next(res.payload)
        } else {
          this.currentUserSubject.next(null)
        }
        this.isCurrentUserLoadedSubject.next(true)
      }, error: (err) => {
        this.currentUserSubject.next(null)
        this.isCurrentUserLoadedSubject.next(true)
      }
    })
  }


  register(formData: FormData) {
    const payload = formData
    return this.http.post<ServerResponse<string[]>>(`${this.url}/register`, payload)
  }

  login(username: string, password: string, isAdmin: boolean) {
    const payload = { username, password, isAdmin }
    return this.http.post<ServerResponse<CurrentUser>>(`${this.url}/login`, payload, {
      withCredentials: true
    }).pipe(tap((res) => {
      if (res.success && res.payload) {
        this.currentUserSubject.next(res.payload)
      } else {
        this.currentUserSubject.next(null)
      }
    }))
  }

  updateUser(formData: FormData) {
    const payload = formData
    return this.http.post<ServerResponse<string[]>>(`${this.url}/update-user`, payload, {
      withCredentials: true
    })
  }

  updateSelectedUser(userId: string, formData: FormData) {
    const payload = formData
    return this.http.post<ServerResponse<string[]>>(`${this.url}/update-selected-user/${userId}`, payload, {
      withCredentials: true
    })
  }

  changePassword(oldPassword: string, newPassword: string, newPasswordConfirmation: string) {
    const payload = { oldPassword, newPassword, newPasswordConfirmation }
    return this.http.post<ServerResponse<string[]>>(`${this.url}/change-password`, payload, {
      withCredentials: true
    }).pipe(tap((res) => {
      if (res.success) {
        this.currentUserSubject.next(null)
      }
    }), catchError((err) => {
      console.error(err)
      return throwError(() => err)
    }))
  }

  logout() {
    return this.http.get<ServerResponse<null>>(`${this.url}/logout`, {
      withCredentials: true
    }).pipe(tap((res) => {
      if (res.success) {
        this.currentUserSubject.next(null)
      }
    }), catchError((err) => {
      console.error(err)
      return throwError(() => err)
    }))
  }

}
