import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'indianCurrency'
})
export class IndianCurrencyPipe implements PipeTransform {

   transform(value: number | string): string {
    if (value == null) return '';

    const num = typeof value === 'string' ? parseFloat(value.replace(/,/g, '')) : value;
    if (isNaN(num)) return '';

    // Indian grouping: 1,23,45,678  (last 3 digits together, then pairs)
    const parts = num.toString().split('.');
    const integer = parts[0];
    const fraction = parts.length > 1 ? '.' + parts[1] : '';

    const lastThree = integer.slice(-3);
    const other = integer.slice(0, -3);
    const grouped = other.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    const formatted = (other ? grouped + ',' : '') + lastThree + fraction;

    return '₹' + formatted;
  }

}
