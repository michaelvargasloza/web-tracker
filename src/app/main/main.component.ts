import { Component, OnInit } from '@angular/core';
import { ConnectionService } from '../connection/connection.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class MainComponent implements OnInit {
  userData: any = null;

  constructor(private connectionService: ConnectionService) {}

  ngOnInit(): void {
    this.userData = this.connectionService.getUserData();
    console.log('User data in MainComponent:', this.userData);
  }
}