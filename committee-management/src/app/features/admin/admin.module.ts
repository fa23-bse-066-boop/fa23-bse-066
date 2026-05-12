import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { BaseChartDirective } from 'ng2-charts';
import { AdminLayoutComponent }    from './admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { CommitteesComponent }     from './committees/committees.component';
import { MembersComponent }        from './members/members.component';
import { MeetingsComponent }       from './meetings/meetings.component';
import { TasksComponent }          from './tasks/tasks.component';
import { ReportsComponent }        from './reports/reports.component';
import { SettingsComponent }       from './settings/settings.component';

const routes: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: '',            redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard',   component: AdminDashboardComponent },
      { path: 'committees',  component: CommitteesComponent },
      { path: 'members',     component: MembersComponent },
      { path: 'meetings',    component: MeetingsComponent },
      { path: 'tasks',       component: TasksComponent },
      { path: 'reports',     component: ReportsComponent },
      { path: 'settings',    component: SettingsComponent }
    ]
  }
];

@NgModule({
  declarations: [
    AdminLayoutComponent, AdminDashboardComponent,
    CommitteesComponent, MembersComponent,
    MeetingsComponent, TasksComponent, ReportsComponent, SettingsComponent
  ],
  imports: [CommonModule, SharedModule, BaseChartDirective, RouterModule.forChild(routes)]
})
export class AdminModule {}
