import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthService } from './auth.service';
import { AuthResponse } from '../models';

const mockResponse: AuthResponse = {
  token: 'test-token',
  user: { id: 1, name: 'John', email: 'john@test.com', defaultHourlyRate: 50 }
};

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('login() should store token in localStorage', () => {
    service.login('john@test.com', 'password').subscribe();
    const req = httpMock.expectOne('http://localhost:5000/api/auth/login');
    req.flush(mockResponse);

    expect(localStorage.getItem('token')).toBe('test-token');
  });

  it('login() should update currentUser signal', () => {
    service.login('john@test.com', 'password').subscribe();
    const req = httpMock.expectOne('http://localhost:5000/api/auth/login');
    req.flush(mockResponse);

    expect(service.currentUser()?.name).toBe('John');
  });

  it('register() should store user data on success', () => {
    service.register('John', 'john@test.com', 'password123', 50).subscribe();
    const req = httpMock.expectOne('http://localhost:5000/api/auth/register');
    req.flush(mockResponse);

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.currentUser()?.email).toBe('john@test.com');
  });

  it('logout() should clear localStorage and reset user', () => {
    localStorage.setItem('token', 'some-token');
    service.logout();

    expect(localStorage.getItem('token')).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('getToken() should return null when not authenticated', () => {
    expect(service.getToken()).toBeNull();
  });

  it('isAuthenticated() should return true when token exists', () => {
    localStorage.setItem('token', 'some-token');
    expect(service.isAuthenticated()).toBeTrue();
  });
});
