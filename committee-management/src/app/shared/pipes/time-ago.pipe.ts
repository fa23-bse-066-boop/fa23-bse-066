import { Pipe, PipeTransform } from '@angular/core';
import { formatDistanceToNow } from 'date-fns';

@Pipe({
  name: 'timeAgo'
,
  standalone: false
})
export class TimeAgoPipe implements PipeTransform {
  /**
   * Format a date as relative time (e.g., "2 hours ago")
   * @param value - The date to format
   * @param addSuffix - Whether to add "ago" suffix
   * @returns Relative time string
   */
  transform(value: string | Date | null, addSuffix: boolean = true): string {
    if (!value) return '';

    try {
      const date = typeof value === 'string' ? new Date(value) : value;
      return formatDistanceToNow(date, { addSuffix });
    } catch (error) {
      return '';
    }
  }
}
