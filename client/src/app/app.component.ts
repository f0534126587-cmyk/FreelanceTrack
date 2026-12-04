import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AsyncPipe } from '@angular/common';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatToolbarModule, MatSidenavModule, MatListModule,
    MatIconModule, MatButtonModule, AsyncPipe
  ],
  template: `
    @if (auth.isAuthenticated()) {
      <mat-toolbar color="primary" class="app-toolbar">
        <span>FreelanceTrack</span>
        <span class="spacer"></span>
        <span>{{ auth.currentUser()?.name }}</span>
        <button mat-icon-button (click)="auth.logout()" title="Logout">
          <mat-icon>logout</mat-icon>
        </button>
      </mat-toolbar>

      <div class="app-layout">
        <mat-nav-list class="side-nav">
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active-link">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/clients" routerLinkActive="active-link">
            <mat-icon matListItemIcon>people</mat-icon>
            <span matListItemTitle>Clients</span>
          </a>
          <a mat-list-item routerLink="/projects" routerLinkActive="active-link">
            <mat-icon matListItemIcon>work</mat-icon>
            <span matListItemTitle>Projects</span>
          </a>
          <a mat-list-item routerLink="/invoices" routerLinkActive="active-link">
            <mat-icon matListItemIcon>receipt</mat-icon>
            <span matListItemTitle>Invoices</span>
          </a>
        </mat-nav-list>

        <main class="main-content">
          <router-outlet />
        </main>
      </div>
    } @else {
      <router-outlet />
    }
  `,
  styles: [`
    .app-toolbar { position: fixed; top: 0; z-index: 100; width: 100%; }
    .spacer { flex: 1; }
    .side-nav {
      position: fixed; top: 64px; left: 0; bottom: 0;
      width: 220px; background: white;
      border-right: 1px solid #e0e0e0; padding-top: 8px;
    }
    .active-link { background: rgba(63,81,181,0.1); border-left: 3px solid #3f51b5; }
  `]
})
export class AppComponent {
  constructor(public auth: AuthService) {}
}
