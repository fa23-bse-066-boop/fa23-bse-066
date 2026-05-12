import { Component, OnInit, HostListener } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';
import { DomSanitizer } from '@angular/platform-browser';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  badge?: number;
  group?: string;
}

@Component({
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.scss']
,
  standalone: false
})
export class AdminLayoutComponent implements OnInit {
  sidebarCollapsed = false;
  mobileOpen = false;
  currentRoute = '';

  navItems: NavItem[] = [
    { label: 'Dashboard',   icon: 'grid',     route: '/admin/dashboard',  group: 'Overview' },
    { label: 'Committees',  icon: 'layers',   route: '/admin/committees', group: 'Management' },
    { label: 'Members',     icon: 'users',    route: '/admin/members',    group: 'Management' },
    { label: 'Meetings',    icon: 'calendar', route: '/admin/meetings',   group: 'Management', badge: 3 },
    { label: 'Tasks',       icon: 'check-sq', route: '/admin/tasks',      group: 'Management' },
    { label: 'Reports',     icon: 'bar-chart',route: '/admin/reports',    group: 'Analytics' },
    { label: 'Settings',    icon: 'settings', route: '/admin/settings',   group: 'System' }
  ];

  groups = ['Overview', 'Management', 'Analytics', 'System'];

  constructor(public authService: AuthService, private router: Router, private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe((e: any) => {
      this.currentRoute = e.urlAfterRedirects;
      if (window.innerWidth < 1024) this.mobileOpen = false;
    });
    this.currentRoute = this.router.url;
    this.checkScreenSize();
  }

  @HostListener('window:resize')
  checkScreenSize(): void {
    if (window.innerWidth < 1024) { this.sidebarCollapsed = false; }
  }

  getGroupItems(group: string): NavItem[] {
    return this.navItems.filter(n => n.group === group);
  }

  isActive(route: string): boolean {
    return this.currentRoute.startsWith(route);
  }

  toggleSidebar(): void  { this.sidebarCollapsed = !this.sidebarCollapsed; }
  toggleMobile(): void   { this.mobileOpen = !this.mobileOpen; }
  logout(): void         { this.authService.logout(); }

  getCurrentPageName(): string {
    const route = this.currentRoute.split('/').pop() || 'dashboard';
    return route.charAt(0).toUpperCase() + route.slice(1);
  }

  getIcon(name: string): any {
    const icons: { [key: string]: string } = {
      'grid': `<svg viewBox="0 0 24 24" fill="none" width="20" height="20">
        <rect x="3" y="3" width="7" height="7" stroke="currentColor" stroke-width="1.5" rx="1"/>
        <rect x="14" y="3" width="7" height="7" stroke="currentColor" stroke-width="1.5" rx="1"/>
        <rect x="3" y="14" width="7" height="7" stroke="currentColor" stroke-width="1.5" rx="1"/>
        <rect x="14" y="14" width="7" height="7" stroke="currentColor" stroke-width="1.5" rx="1"/>
      </svg>`,
      'layers': `<svg viewBox="0 0 24 24" fill="none" width="20" height="20">
        <path d="M12 2L2 7v5l10 5 10-5V7l-10-5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M2 12l10 5 10-5M2 17l10 5 10-5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      </svg>`,
      'users': `<svg viewBox="0 0 24 24" fill="none" width="20" height="20">
        <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2a2.992 2.992 0 00-.879-2.121M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2a2.992 2.992 0 01.879-2.121M7 20a4 4 0 11-8 0 4 4 0 018 0zm6-7a4 4 0 11-8 0 4 4 0 018 0z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
      'calendar': `<svg viewBox="0 0 24 24" fill="none" width="20" height="20">
        <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.5"/>
        <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`,
      'check-sq': `<svg viewBox="0 0 24 24" fill="none" width="20" height="20">
        <path d="M9.5 5a4.5 4.5 0 110 9 4.5 4.5 0 010-9z" stroke="currentColor" stroke-width="1.5"/>
        <path d="M21 10l-5.197 5.197a1 1 0 01-1.414 0L9 12.414" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
      'bar-chart': `<svg viewBox="0 0 24 24" fill="none" width="20" height="20">
        <rect x="3" y="12" width="4" height="9" stroke="currentColor" stroke-width="1.5" rx="1"/>
        <rect x="10" y="5" width="4" height="16" stroke="currentColor" stroke-width="1.5" rx="1"/>
        <rect x="17" y="8" width="4" height="13" stroke="currentColor" stroke-width="1.5" rx="1"/>
      </svg>`,
      'settings': `<svg viewBox="0 0 24 24" fill="none" width="20" height="20">
        <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.5"/>
        <path d="M12 1v3m0 16v3M4.22 4.22l2.12 2.12m8.92 8.92l2.12 2.12M1 12h3m16 0h3M4.22 19.78l2.12-2.12m8.92-8.92l2.12-2.12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>`
    };
    return this.sanitizer.bypassSecurityTrustHtml(icons[name] || icons['grid']);
  }
}
