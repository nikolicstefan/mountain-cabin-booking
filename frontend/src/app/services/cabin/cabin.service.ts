import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ServerResponse } from '../../../../../shared/types/server-response';

@Injectable({
  providedIn: 'root'
})
export class CabinService {

  url = "http://localhost:4000/cabin"

  constructor(private http: HttpClient) { }

  getTotalCabins() {
    return this.http.get<ServerResponse<number>>(`${this.url}/get-total-cabins`)
  }

}
