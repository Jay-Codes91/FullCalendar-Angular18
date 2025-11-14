export interface IReservas{
    id: number,
    cedula: string,
    nombre: string,
    apellido: string,
    fecha: string,
    inicio: string,
    fin: string,
    title: string,
    start: string,
    end: string
}

export interface IReservas2{
    cedula: string,
    nombre: string,
    apellido: string,
    fecha: string,
    inicio: string,
    fin: string,
    title: string,
    start: string,
    end: string
}

export interface ICalendar{
    title: string,
    start: Date,
    end: Date
}