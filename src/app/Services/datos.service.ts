import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { IReservas2 } from '../Models/calendario';

environment
@Injectable({
  providedIn: 'root'
})
export class DatosService {

  private _http = inject(HttpClient);
  apiUrl: string = '';
  endpoint: string = 'api/Calendario/Completo';
  endPoint2: string = 'api/Calendario/Fullcalendar';
  endPoint3: string = 'api/Calendario/addReservas';
  endPoint4: string = 'api/Calendario/deleteReserva/';
  endPoint5: string = 'api/Calendario/reserva/';

  constructor() {
     this.apiUrl = environment.apiUrl;
   }

   getCalendario(): Observable<any>{
    return this._http.get(this.apiUrl + this.endpoint);
   }

   getFullCalendar(): Observable<any>{
    return this._http.get(this.apiUrl + this.endPoint2);
   }

   getReservaId(id: any): Observable<any>{
    return this._http.get(this.apiUrl + this.endPoint5 + id);
   }

   postReservas(Reserva: IReservas2): Observable<any>{
     return this._http.post(this.apiUrl + this.endPoint3, Reserva)
   }

   deleteReservas(id: number): Observable<any>{
    return this._http.delete(this.apiUrl + this.endPoint4 + id);
   }
}
