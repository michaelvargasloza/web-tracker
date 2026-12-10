import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import { ConnectionService } from '../services/connection/connection.service';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let connectionSpy: jasmine.SpyObj<ConnectionService>;
  let authSpy: jasmine.SpyObj<AuthService>;
  let router: Router;

  beforeEach(async () => {
    connectionSpy = jasmine.createSpyObj<ConnectionService>('ConnectionService', ['login']);
    authSpy = jasmine.createSpyObj<AuthService>('AuthService', [
      'isAuthenticated',
      'setCredentials',
    ]);
    authSpy.isAuthenticated.and.returnValue(false);

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter([]),
        { provide: ConnectionService, useValue: connectionSpy },
        { provide: AuthService, useValue: authSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should show validation error when submitting empty credentials', () => {
    component.email = '  ';
    component.password = '';

    component.onSubmit();

    expect(component.errorMessage).toBe('Ingresa tu usuario y password.');
    expect(connectionSpy.login).not.toHaveBeenCalled();
  });

  it('should store credentials and navigate to /main on successful login', () => {
    const navigateSpy = spyOn(router, 'navigate');
    connectionSpy.login.and.returnValue(
      of({ id: 1, name: 'Demo', email: 'user@test.com' })
    );
    component.email = 'user@test.com';
    component.password = 'dummy-pass';

    component.onSubmit();

    expect(authSpy.setCredentials).toHaveBeenCalledWith('user@test.com', 'dummy-pass');
    expect(navigateSpy).toHaveBeenCalledWith(['/main']);
    expect(component.isLoading).toBeFalse();
  });

  it('should display error message when login fails', () => {
    connectionSpy.login.and.returnValue(throwError(() => new Error('401')));
    component.email = 'user@test.com';
    component.password = 'wrong';

    component.onSubmit();

    expect(component.errorMessage).toBe('Usuario o password incorrecto');
    expect(component.isLoading).toBeFalse();
  });
});
