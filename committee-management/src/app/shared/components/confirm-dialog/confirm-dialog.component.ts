import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
,
  standalone: false
})
export class ConfirmDialogComponent {
  @Input() title: string = 'Confirm';
  @Input() message: string = 'Are you sure?';
  @Input() confirmText: string = 'Confirm';
  @Input() cancelText: string = 'Cancel';
  @Input() confirmType: 'primary' | 'danger' = 'danger';
  @Input() isOpen: boolean = false;

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  /**
   * Emit confirmed event
   */
  onConfirm(): void {
    this.confirmed.emit();
  }

  /**
   * Emit cancelled event
   */
  onCancel(): void {
    this.cancelled.emit();
  }

  /**
   * Close dialog on backdrop click
   */
  onBackdropClick(): void {
    this.onCancel();
  }
}
