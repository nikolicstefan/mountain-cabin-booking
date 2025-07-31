import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  constructor(private http: HttpClient) { }

  uri = "http://localhost:4000/users"

  login(username: string, password: string) {
    const body = { username, password }
    return this.http.post<User>(`${this.uri}/login`, body)
  }

}
