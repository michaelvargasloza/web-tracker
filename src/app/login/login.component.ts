import { Component, OnInit } from '@angular/core';
import { ConnectionService } from '../services/connection/connection.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../auth/auth.service';
import { PreloaderComponent } from '../preloader/preloader.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    PreloaderComponent,
  ],
})
export class LoginComponent implements OnInit {
  email: string = '';
  password: string = '';
  errorMessage: string = '';
  loading: boolean = false;

  constructor(
    private connectionService: ConnectionService,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/main']);
    }
  }

  onSubmit(): void {
    this.loading = true;
    this.errorMessage = '';
    this.connectionService.login(this.email, this.password).subscribe(
      () => {
        this.authService.setCredentials(this.email, this.password);
        setTimeout(() => {
          this.router.navigate(['/main']);
          this.loading = false;
        }, 2000);
      },
      () => {
        this.errorMessage = 'Usuario o password incorrecto';
        this.loading = false;
      }
    );
  }
}
