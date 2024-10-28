import { Component } from '@angular/core';
import { ConnectionService } from '../connection/connection.service';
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
export class LoginComponent {
  email: string = '';
  password: string = '';
  errorMessage: string = '';
  loading: boolean = false;

  constructor(
    private connectionService: ConnectionService,
    private router: Router,
    private authService: AuthService
  ) {}

  onSubmit(): void {
    this.loading = true;
    this.errorMessage = '';
    this.connectionService.login(this.email, this.password).subscribe(
      (response) => {
        console.log('Login successful', response);
        this.authService.setCredentials(this.email, this.password);

        setTimeout(() => {
          this.router.navigate(['/main']);
          this.loading = false;
        }, 2000);
      },
      (error) => {
        console.error('Login failed', error);
        this.errorMessage = 'Usuario o password incorrecto';
        this.loading = false;
      }
    );
  }
}
