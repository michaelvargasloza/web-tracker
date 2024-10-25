import { Component } from '@angular/core';
import { ConnectionService } from '../connection/connection.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../auth/auth.service';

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
    MatButtonModule
  ]
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(private connectionService: ConnectionService, private router: Router, private authService: AuthService) {}

  onSubmit(): void {
    this.errorMessage = '';
    this.connectionService.login(this.email, this.password).subscribe(
      (response) => {
        console.log('Login successful', response);
        this.authService.setCredentials(this.email, this.password);
        this.router.navigate(['/main']);
      },
      (error) => {
        console.error('Login failed', error);
        this.errorMessage = 'Usuario o password incorrecto';
      }
    );
  }
}
