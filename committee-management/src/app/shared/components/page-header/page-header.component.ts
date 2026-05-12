import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';

export interface Breadcrumb {
  label: string;
  route?: string;
}

@Component({
  selector: 'app-page-header',
  templateUrl: './page-header.component.html',
  styleUrls: ['./page-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
,
  standalone: false
})
export class PageHeaderComponent {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() breadcrumbs: Breadcrumb[] = [];

  constructor(private router: Router) {}

  /**
   * Navigate to breadcrumb route
   */
  navigateTo(route?: string): void {
    if (route) {
      this.router.navigate([route]);
    }
  }

  /**
   * Navigate to home
   */
  goHome(): void {
    this.router.navigate(['/']);
  }
}
