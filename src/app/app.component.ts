import { Component, inject, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators, FormsModule} from '@angular/forms';
import { FullCalendarModule } from '@fullcalendar/angular';
import { Calendar, CalendarOptions, EventClickArg, EventInput } from '@fullcalendar/core'; // useful for typechecking
import bootstrap5Plugin from '@fullcalendar/bootstrap5';
import esLocale from '@fullcalendar/core/locales/es';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { DatosService } from './Services/datos.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ICalendar, IReservas, IReservas2 } from './Models/calendario';
import { DatePickerModule } from 'primeng/datepicker';
import { IftaLabelModule } from 'primeng/iftalabel';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FullCalendarModule, ReactiveFormsModule, DatePickerModule, FormsModule, IftaLabelModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AppComponent implements OnInit {
  
  title = 'fullcalendar-bd';
  form: FormGroup;
  date2!: Date;
  es!: any;
  calendario: IReservas[] = [];
  private _ser = inject(DatosService);
  private _fb = inject(FormBuilder);

  constructor(){
    this.form = this._fb.group({
      cedula: ['', Validators.compose([
        Validators.required
      ])],
      nombre: ['', Validators.compose([
        Validators.required
      ])],
      apellido: ['', Validators.compose([
        Validators.required
      ])],
      title: ['', Validators.compose([
        Validators.required
      ])],
      fecha: ['', Validators.compose([
        Validators.required
      ])],
      start: ['', Validators.compose([
        Validators.required
      ])],
      end: ['', Validators.compose([
        Validators.required
      ])]
    })
  }

  ngOnInit(): void {
    this.getReservasC();
    this.getReservasF();
  }

  getReservasC(){
    this._ser.getCalendario().subscribe({
      next: (data) => {
        console.log(data);
        this.calendario = data;    
      },
      error: (err: HttpErrorResponse) => {
        console.log(err.message);
        
      }
    })
  }

  getReservasF(){
    this._ser.getFullCalendar().subscribe({
      next: (data) =>{
        this.calendarOptions.events = data;
      },

      error: (err: HttpErrorResponse) => {
        console.log(err.message);
        
      }
    })
  }

  addReservasCalendario(){
    
    const fechaN = this.form.get('fecha')?.value;
    const startN = this.form.get('start')?.value;
    const endN = this.form.get('end')?.value;

    const tIni = new Date();
    const pInicio = startN.split(":");
    tIni.setHours(pInicio[0], pInicio[1]);

    const tFin = new Date();
    const pFin = endN.split(":");
    tFin.setHours(pFin[0], pFin[1]);

    const reserva: IReservas2 = {
      cedula: this.form.get('cedula')?.value,
      nombre: this.form.get('nombre')?.value,
      apellido: this.form.get('apellido')?.value,
      fecha: fechaN,
      inicio: startN,
      fin: endN,
      title: this.form.get('title')?.value,
      start: fechaN + "T" + startN,
      end: fechaN + "T" + endN
    };
    console.log(reserva);

    if(tFin.getTime() < tIni.getTime()){
      Swal.fire({
        icon: 'error',
        title: '<strong>La hora de salida no puede ser menor que la hora inicial</strong>',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: 'rgb(0, 81, 158)'
      });
    }
    else if (tFin.getTime() === tIni.getTime()){
      Swal.fire({
        icon: 'error',
        title: '<strong>La hora de inicio y de salida son iguales</strong>',
        confirmButtonText: 'Aceptar',
        confirmButtonColor: 'rgb(0, 81, 158)'
      })
    }
    else if (tFin.getTime() > tIni.getTime()){
      this._ser.postReservas(reserva).subscribe({
      next: (data) => {
        this.getReservasC();
        this.getReservasF();
        Swal.fire({
          icon: 'success',
          title: 'Añadido con éxito',
          confirmButtonText: 'Aceptar',
          confirmButtonColor: '#51a2ff',
        });
      },
      error: (err: HttpErrorResponse) => {
        
        if (err.status == 404) {
          Swal.fire({
            icon: 'error',
            title: 'Este espacio se encuentra reservado',
            confirmButtonText: 'Aceptar',
            confirmButtonColor: '#51a2ff',
          });
        }

        if (err.status == 400) {
          Swal.fire({
            icon: 'error',
            title: 'Hay un error',
            confirmButtonText: 'Aceptar',
            confirmButtonColor: '#51a2ff',
          });
        }
        
      },
    });
    }
  }

  deleteReserva(id: number){
    Swal.fire({
      icon: 'question',
      title: '¿Deseas eliminar esta reserva?',
      showDenyButton: true,
      confirmButtonText: 'Si',
      confirmButtonColor: '#51a2ff',
      denyButtonText: 'No',
      denyButtonColor: '#ff6467'
    }).then((result: any) =>{
      if (result.isConfirmed) {
         this._ser.deleteReservas(id).subscribe({
          next: (data) => {
            Swal.fire({
              icon: 'success',
              title: 'Reserva eliminada con éxito',
              confirmButtonText: 'Aceptar',
              confirmButtonColor: '#51a2ff',
            });
            this.getReservasC();
            this.getReservasF();
          },
          error: (err: HttpErrorResponse) => {
            Swal.fire({
              icon: 'error',
              title: 'Hubo un error: ' + err.message,
              confirmButtonText: 'Aceptar',
              confirmButtonColor: '#51a2ff',
            });
          }
         })
       } else if (result.isDenied) {
         Swal.fire({
          icon: 'info',
          title: 'Solicitud cancelada',
          confirmButtonText: 'Aceptar',
          confirmButtonColor: '#51a2ff',
        });
       }
    })
   
  }



  calendarOptions: CalendarOptions = {
    locale: esLocale,
    themeSystem: 'bootstrap5',
    initialView: 'timeGridWeek',
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin, bootstrap5Plugin],
    headerToolbar: {
      left: 'timeGridDay,timeGridWeek,dayGridMonth,today',
      center: 'title',
      right: 'prev,next',
    },
    customButtons: {
      addEventButton: {
        text: "Añadir",
        click: (info) => alert("Hola")
      }
    },
    dateClick: (arg) => this.handleDateClick(arg),
    eventClick: (info) => this.handleEventClick(info),
    /*events: [
      { title: 'event 1', start: '2025-11-05T10:00:00', end: '2025-11-05T14:00:00' },
      { title: 'event 1', allDay:true, date: '2025-11-06' },
      { title: 'event 2', date: '2025-11-11' }
    ],*/
    eventBackgroundColor: '#009966',
    slotLabelFormat:{
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    },
    eventTimeFormat: {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }
    
  };

  handleDateClick(arg: any){
    Swal.fire({
      icon: 'info',
      title: 'No hay reserva en este espacio',
      confirmButtonText: 'Aceptar',
      confirmButtonColor: '#51a2ff',
    });
  }

  handleEventClick(info: EventClickArg){
    const idReserva = info.event.id;

    this._ser.getReservaId(idReserva).subscribe({
      next: (data: IReservas) => {
        console.log(data.nombre);
        Swal.fire({
          icon: 'info',
          title: 'Reseva: ' + info.event.title,
          html:
            `<p>A nombre de: ${data.nombre} ${data.apellido}` +
            `<p>Empieza: ${data.fecha} ${data.inicio}</p>` +
            `<p>Finaliza: ${data.fecha} ${data.fin}</p>`,
          confirmButtonText: 'Aceptar',
          confirmButtonColor: '#51a2ff',
        });
      }
    })
    //alert("Info: " + info.event.title + " " + info.event.startStr);
  }
}
