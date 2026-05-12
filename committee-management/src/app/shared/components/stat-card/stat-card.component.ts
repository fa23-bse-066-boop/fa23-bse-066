import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  templateUrl: './stat-card.component.html',
  styleUrls: ['./stat-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
,
  standalone: false
})
export class StatCardComponent implements OnInit {
  @Input() label: string = '';
  @Input() value: string | number = 0;
  @Input() change: string = '';
  @Input() changeType: 'up' | 'down' | 'neutral' = 'neutral';
  @Input() icon: string = '';
  @Input() color: string = 'primary';

  displayValue: number = 0;
  private animationInterval: any;

  ngOnInit(): void {
    this.animateValue();
  }

  ngOnDestroy(): void {
    if (this.animationInterval) {
      clearInterval(this.animationInterval);
    }
  }

  /**
   * Animate value counting from 0 to final value
   */
  private animateValue(): void {
    const numValue = typeof this.value === 'string' ? parseInt(this.value, 10) : this.value;
    
    if (isNaN(numValue)) {
      this.displayValue = 0;
      return;
    }

    const increment = Math.max(1, Math.floor(numValue / 30)); // Animate over ~30 steps
    let current = 0;

    this.animationInterval = setInterval(() => {
      if (current < numValue) {
        current = Math.min(current + increment, numValue);
        this.displayValue = current;
      } else {
        this.displayValue = numValue;
        clearInterval(this.animationInterval);
      }
    }, 30);
  }

  /**
   * Get change indicator icon
   */
  getChangeIcon(): string {
    switch (this.changeType) {
      case 'up':
        return '↑';
      case 'down':
        return '↓';
      default:
        return '→';
    }
  }
}
