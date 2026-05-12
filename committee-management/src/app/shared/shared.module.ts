import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

// Components
import { PageHeaderComponent } from './components/page-header/page-header.component';
import { StatCardComponent } from './components/stat-card/stat-card.component';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { DataTableComponent } from './components/data-table/data-table.component';
import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component';

// Pipes
import { TruncatePipe } from './pipes/truncate.pipe';
import { TimeAgoPipe } from './pipes/time-ago.pipe';

@NgModule({
  declarations: [
    // Components
    PageHeaderComponent,
    StatCardComponent,
    ConfirmDialogComponent,
    DataTableComponent,
    LoadingSpinnerComponent,
    // Pipes
    TruncatePipe,
    TimeAgoPipe
  ],
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule
  ],
  exports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    // Components
    PageHeaderComponent,
    StatCardComponent,
    ConfirmDialogComponent,
    DataTableComponent,
    LoadingSpinnerComponent,
    // Pipes
    TruncatePipe,
    TimeAgoPipe
  ]
})
export class SharedModule {}
