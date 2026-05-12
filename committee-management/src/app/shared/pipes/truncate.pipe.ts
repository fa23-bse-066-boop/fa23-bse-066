import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate'
,
  standalone: false
})
export class TruncatePipe implements PipeTransform {
  /**
   * Truncate text at word boundary and add ellipsis
   * @param value - The text to truncate
   * @param limit - Maximum character length
   * @returns Truncated text with ellipsis
   */
  transform(value: string | null, limit: number = 80): string {
    if (!value) return '';
    if (value.length <= limit) return value;

    // Find the last space within the limit
    const truncated = value.substring(0, limit);
    const lastSpaceIndex = truncated.lastIndexOf(' ');

    if (lastSpaceIndex > 0) {
      return truncated.substring(0, lastSpaceIndex) + '...';
    }

    return truncated + '...';
  }
}
