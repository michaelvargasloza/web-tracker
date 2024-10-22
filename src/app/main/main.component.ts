import { Component, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import * as mapboxgl from 'mapbox-gl';
import { ConnectionService } from '../connection/connection.service';
import { AuthService } from '../auth/auth.service'; // Importa el servicio

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css'],
  standalone: true,
  imports: [CommonModule],
})
export class MainComponent implements OnInit {
  map: mapboxgl.Map | undefined;
  style = 'mapbox://styles/mapbox/streets-v11';
  lat: number = -16.5008;
  lng: number = -68.1193;
  devices: any[] = [];

  constructor(
    @Inject(PLATFORM_ID) private platformId: any,
    private connectionService: ConnectionService,
    private authService: AuthService // Inyecta el servicio
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.map = new mapboxgl.Map({
        accessToken: 'pk.eyJ1IjoibWljaGFlbDE2NjkzIiwiYSI6ImNtMjlkcTJjbjA0NjEydG9kaGxtMmlmYjcifQ.OvZsYHqIS3PuaE7L2Q0TfA',
        container: 'map',
        style: this.style,
        zoom: 13,
        center: [this.lng, this.lat],
        attributionControl: false,
      });

      const email = this.authService.getEmail(); // Obtener el email del servicio
      const password = this.authService.getPassword(); // Obtener la contraseña del servicio
      if (email && password) {
        this.loadDevices(email, password); // Cargar dispositivos
      } else {
        console.error('No se encontraron las credenciales del usuario.');
      }
    }
  }

  loadDevices(email: string, password: string) {
    this.connectionService.getDevices(email, password).subscribe(
      (data) => {
        this.devices = data;
        console.log('Dispositivos:', this.devices);
      },
      (error) => {
        console.error('Error al obtener dispositivos:', error);
      }
    );
  }

  onMapStyleChange(event: Event) {
    const selectElement = event.target as HTMLSelectElement;
    const newStyle = selectElement.value;
    if (this.map) {
      this.map.setStyle(newStyle);
    }
  }
}