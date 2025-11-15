import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { filter, distinctUntilChanged } from 'rxjs/operators';
import { NgFor, NgClass, NgIf } from '@angular/common';
import { MenuService, MenuItem } from '../app/services/menu.service';

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [RouterLink, NgFor, NgClass, NgIf],
  template: `
    <nav class="breadcrumb" aria-label="breadcrumb">
      <ol class="breadcrumb-list">
        <li *ngFor="let breadcrumb of breadcrumbs" class="breadcrumb-item" [ngClass]="{'active': breadcrumb.isActive}">
          <a *ngIf="!breadcrumb.isActive" [routerLink]="breadcrumb.url" class="breadcrumb-link">{{ breadcrumb.title }}</a>
          <span *ngIf="breadcrumb.isActive" class="breadcrumb-current">{{ breadcrumb.title }}</span>
        </li>
      </ol>
    </nav>
  `,
  styles: [`
    .breadcrumb {
      padding: 8px 15px;
      margin-bottom: 1rem;
 
      background-color:#f8f9fa;
      border-radius: 4px;
    
    }
    .breadcrumb-list {
      display: flex;
      list-style: none;
      padding: 0;
      margin: 0;
      flex-wrap: wrap;
    }
    .breadcrumb-item {
      display: flex;
      align-items: center;
    }
    .breadcrumb-item + .breadcrumb-item::before {
      content: '>';
      padding: 0 8px;
      color: #6c757d;
    }
    .breadcrumb-link {
     
      color:#052c65;
      text-decoration: none;
    }
    .breadcrumb-link:hover {
      text-decoration: underline;
    }
    .breadcrumb-current {
      color: #495057;
    }
    .active {
      font-weight: 500;
    }
  `]
})
export class BreadcrumbComponent implements OnInit {
  breadcrumbs: Array<{ title: string; url: string; isActive: boolean }> = [];
  private menus: MenuItem[] = [];

  constructor(
    private router: Router,
    private menuService: MenuService
  ) {}

  ngOnInit() {
    this.menuService.getMenus().subscribe(menus => {
      this.menus = menus;
      this.updateBreadcrumbs();
    });

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      distinctUntilChanged()
    ).subscribe(() => {
      this.updateBreadcrumbs();
    });
  }

  private updateBreadcrumbs() {
    console.log('Current URL:', this.router.url); // Debugging
    const urlSegments = this.router.url.split('/').filter(segment => segment);
    this.breadcrumbs = [];

    if (this.router.url === '/dashboard') {
      this.breadcrumbs.push({ title: 'Dashboard', url: '/dashboard', isActive: true });
      return;
    }

    let currentUrl = '';
    for (const segment of urlSegments) {
      currentUrl += '/' + segment;
      const menuItem = this.findMenuItem(currentUrl, this.menus);
      if (menuItem) {
        const isActive = currentUrl === this.router.url;
        this.breadcrumbs.push({ title: menuItem.title, url: currentUrl, isActive });

        // Add parent menu if this is a child route
        if (menuItem.children || this.hasParent(currentUrl, this.menus)) {
          const parent = this.findParentMenu(currentUrl, this.menus);
          if (parent && !this.breadcrumbs.some(b => b.title === parent.title)) {
            this.breadcrumbs.unshift({ title: parent.title, url: parent.route || '', isActive: false });
          }
        }
      }
    }
  }

  private findMenuItem(route: string, menus: MenuItem[]): MenuItem | undefined {
    for (const menu of menus) {
      if (menu.route === route) {
        return menu;
      }
      if (menu.children) {
        const child = this.findMenuItem(route, menu.children);
        if (child) {
          return child;
        }
      }
    }
    return undefined;
  }

  private findParentMenu(route: string, menus: MenuItem[]): MenuItem | undefined {
    for (const menu of menus) {
      if (menu.children) {
        const childMatch = menu.children.find(child => child.route === route);
        if (childMatch) {
          return menu;
        }
        const nestedParent = this.findParentMenu(route, menu.children);
        if (nestedParent) {
          return nestedParent;
        }
      }
    }
    return undefined;
  }

  private hasParent(route: string, menus: MenuItem[]): boolean {
    for (const menu of menus) {
      if (menu.children) {
        if (menu.children.some(child => child.route === route)) {
          return true;
        }
        if (this.hasParent(route, menu.children)) {
          return true;
        }
      }
    }
    return false;
  }
}