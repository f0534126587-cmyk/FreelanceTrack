import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ClientService } from './client.service';
import { Client } from '../models';

const mockClient: Client = {
  id: 1, name: 'Acme', email: 'acme@test.com',
  phone: null!, company: 'Acme Corp',
  createdAt: '2026-01-01T00:00:00Z', projectCount: 2
};

describe('ClientService', () => {
  let service: ClientService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ClientService]
    });
    service = TestBed.inject(ClientService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getAll() should GET /api/clients', () => {
    service.getAll().subscribe(clients => expect(clients.length).toBe(1));
    const req = httpMock.expectOne('http://localhost:5000/api/clients');
    expect(req.request.method).toBe('GET');
    req.flush([mockClient]);
  });

  it('create() should POST to /api/clients', () => {
    const payload = { name: 'New Client', email: 'new@test.com' };
    service.create(payload).subscribe(c => expect(c.name).toBe('New Client'));
    const req = httpMock.expectOne('http://localhost:5000/api/clients');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush({ ...mockClient, ...payload });
  });

  it('update() should PUT to /api/clients/:id', () => {
    const payload = { name: 'Updated', email: 'u@test.com' };
    service.update(1, payload).subscribe();
    const req = httpMock.expectOne('http://localhost:5000/api/clients/1');
    expect(req.request.method).toBe('PUT');
    req.flush({ ...mockClient, ...payload });
  });

  it('delete() should DELETE /api/clients/:id', () => {
    service.delete(1).subscribe();
    const req = httpMock.expectOne('http://localhost:5000/api/clients/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });
});
