import { Component } from '@angular/core';

@Component({
  selector: 'app-user-dashboard',
  template: `<div class="page-container"><h1 class="page-title">My Dashboard</h1><p class="page-subtitle">Your committee overview</p></div>`,
  styles: [`.page-container { padding: 2rem; }`]
,
  standalone: false
})
export class UserDashboardComponent {}
