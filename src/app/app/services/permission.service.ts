import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  private menuSummarySource = new BehaviorSubject<any[]>([]);
  menuSummary$ = this.menuSummarySource.asObservable();

  setMenuSummary(data: any[]) {
    this.menuSummarySource.next(data);
  }

  getMenuSummaryValue(): any[] {
    return this.menuSummarySource.value;
  }
}
