import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, Observable, tap, throwError } from 'rxjs';
import { ServerResponse } from '../../../../../shared/types/server-response';
import { CurrentUser } from '../../../../../shared/types/current-user';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  url = "http://localhost:4000/auth"

  private currentUserSubject = new BehaviorSubject<CurrentUser | null>(null)
  currentUser$ = this.currentUserSubject.asObservable()

  constructor(private http: HttpClient) {}

  register(formData: FormData) {
    return this.http.post<ServerResponse<string[]>>(`${this.url}/register`, formData)
  }

  login(username: string, password: string, isAdmin: boolean) {
    const credentials = { username, password, isAdmin }
    return this.http.post<ServerResponse<CurrentUser>>(`${this.url}/login`, credentials, {
      withCredentials: true
    }).pipe(tap((res) => {
      if (res.success && res.payload) {
        this.currentUserSubject.next(res.payload)
      } else {
        this.currentUserSubject.next(null)
        // alert(res.message)
      }
    }))
  }

  loadCurrentUser() {
    return this.http.get<ServerResponse<CurrentUser>>(`${this.url}/load-current-user`, {
      withCredentials: true
    }).subscribe({
      next: (res) => {
        if (res.success && res.payload) {
          this.currentUserSubject.next(res.payload)
        } else {
          this.currentUserSubject.next(null)
          // alert(res.message)
        }
      }, error: (err) => {
        this.currentUserSubject.next(null)
      }
    })
  }

  logout() {
    return this.http.get<ServerResponse<null>>(`${this.url}/logout`, {
      withCredentials: true
    }).pipe(tap((res) => {
      if (res.success) {
        this.currentUserSubject.next(null)
      } else {
        // alert(res.message)
      }
    }), catchError((err) => {
      console.error(err)
      return throwError(() => err)
    }))
  }

}
