import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Response } from '../models/response';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  constructor(private http: HttpClient) { }

  url = "http://localhost:4000/users"

  uploadImage(formData: FormData) {
    return this.http.post<Response<string>>(`${this.url}/upload-image`, formData)
  }

  deleteImage(imageName: string) {
    const body = { imageName }
    return this.http.post<Response<null>>(`${this.url}/delete-image`, body)
  }

  register(user: User, passwordConfirmation: string) {
    const body = { user, passwordConfirmation }
    return this.http.post<Response<string[]>>(`${this.url}/register`, body)
  }

  login(username: string, password: string, isAdmin: boolean) {
    const body = { username, password, isAdmin }
    type UserDataType = Pick<User, "type" | "username">
    return this.http.post<Response<UserDataType>>(`${this.url}/login`, body)
  }

}
