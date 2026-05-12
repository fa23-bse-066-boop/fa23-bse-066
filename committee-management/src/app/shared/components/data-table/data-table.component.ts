import { Component, EventEmitter, Input, Output, TemplateRef, ChangeDetectionStrategy } from '@angular/core';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  template?: TemplateRef<any>;
  width?: string;
}

@Component({
  selector: 'app-data-table',
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
,
  standalone: false
})
export class DataTableComponent {
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() loading: boolean = false;
  @Input() pageSize: number = 10;
  @Input() skeletonRows: number = 5;

  @Output() rowClick = new EventEmitter<any>();
  @Output() sort = new EventEmitter<{ key: string; dir: 'asc' | 'desc' }>();

  currentSort: { key: string; dir: 'asc' | 'desc' } | null = null;

  /**
   * Handle column click for sorting
   */
  onColumnClick(column: TableColumn): void {
    if (!column.sortable) return;

    let direction: 'asc' | 'desc' = 'asc';
    
    if (this.currentSort?.key === column.key && this.currentSort.dir === 'asc') {
      direction = 'desc';
    }

    this.currentSort = { key: column.key, dir: direction };
    this.sort.emit({ key: column.key, dir: direction });
  }

  /**
   * Handle row click
   */
  onRowClick(row: any): void {
    this.rowClick.emit(row);
  }

  /**
   * Get sort indicator for column
   */
  getSortIndicator(column: TableColumn): string {
    if (!column.sortable) return '';
    if (this.currentSort?.key !== column.key) return '⇅';
    return this.currentSort.dir === 'asc' ? '↑' : '↓';
  }

  /**
   * Get paginated data
   */
  getPaginatedData(): any[] {
    return this.data.slice(0, this.pageSize);
  }

  /**
   * Get skeleton rows for loading state
   */
  getSkeletonRows(): any[] {
    return Array(this.skeletonRows).fill({});
  }

  /**
   * TrackBy function for data rows
   */
  trackByRowId(index: number, row: any): any {
    return row.id || index;
  }

  /**
   * TrackBy function for skeleton rows
   */
  trackBySkeletonIndex(index: number): number {
    return index;
  }

  /**
   * TrackBy function for columns
   */
  trackByColumnKey(index: number, column: TableColumn): string {
    return column.key;
  }
}
