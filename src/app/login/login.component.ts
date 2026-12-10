import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  OnInit,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { environment } from '../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { ConnectionService } from '../services/connection/connection.service';
import { PreloaderComponent } from '../preloader/preloader.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    PreloaderComponent,
  ],
})
export class LoginComponent implements OnInit {
  readonly appVersion = environment.appVersion;

  email = '';
  password = '';
  errorMessage = '';
  isLoading = false;

  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor(
    private readonly connectionService: ConnectionService,
    private readonly router: Router,
    private readonly authService: AuthService
  ) {}

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/main']);
    }
  }

  onSubmit(): void {
    if (!this.email.trim() || !this.password) {
      this.errorMessage = 'Ingresa tu usuario y password.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.connectionService
      .login(this.email.trim(), this.password)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.authService.setCredentials(this.email.trim(), this.password);
          this.isLoading = false;
          this.cdr.markForCheck();
          this.router.navigate(['/main']);
        },
        error: () => {
          this.errorMessage = 'Usuario o password incorrecto';
          this.isLoading = false;
          this.cdr.markForCheck();
        },
      });
  }
}
