import { Pipe, PipeTransform } from '@angular/core';

/**
 * Custom pipe to truncate text with ellipsis
 * Demonstrates: Custom Pipes, PipeTransform interface
 * Usage: {{ text | truncate:50 }}
 */
@Pipe({
  name: 'truncate'
})
export class TruncatePipe implements PipeTransform {
  transform(value: string, maxLength: number = 100): string {
    if (!value) return '';
    if (value.length <= maxLength) return value;
    return value.substring(0, maxLength) + '...';
  }
}
