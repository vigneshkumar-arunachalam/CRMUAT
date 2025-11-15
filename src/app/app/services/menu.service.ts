import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface MenuItem {
  title: string;
  route?: string;
  icon?: string;
  children?: MenuItem[];
}

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  private menus: MenuItem[] = [
    { title: 'Dashboard', route: '/dashboard', icon: 'bx bxs-dashboard' },
    {
      title: 'Master',
      icon: 'bx bx-book-content',
      children: [
        { title: 'Accounts', route: '/account', icon: 'bx bx-buildings'},
        { title: 'Contacts', route: '/contacts', icon: 'bx bx-id-card' },
        { title: 'User-Master', route: '/usermaster', icon: 'bx bx-user' },
        { title: 'User Rights', route: '/UserRights', icon: 'bx bx-shield-quarter' },
        { title: 'Excel', route: '/excelComp', icon: 'bx bx-transfer-alt' }
      ]
    },
    {
      title: 'Deal Management',
      icon: 'bx bx-briefcase-alt',
      children: [
        { title: 'Deals', route: '/deals', icon: 'bx bx-transfer-alt' }
      ]
    },
    {
      title: 'Activities',
      icon: 'bx bx-calendar-event',
      children: [
        { title: 'Customer Visit', route: '/customerVisit', icon: 'bx bx-user-check' },
        { title: 'Travel Log', route: '/customerInOut', icon: 'bx bx-log-out' }
      ]
    },
    {
      title: 'Reports',
      icon: 'bx bx-bar-chart-alt-2',
      children: [
        { title: 'CVR', route: '/CSRreport', icon: 'bx bx-file' },
        { title: 'Win-Win Analysis', route: '/contacts', icon: 'bx bx-analyse' },
        { title: 'Employee Tracking', route: '/employeeTracking', icon: 'bx bx-user-check' }
      ]
    }
  ];



  getMenus(): Observable<MenuItem[]> {
    return of(this.menus);
  }
}