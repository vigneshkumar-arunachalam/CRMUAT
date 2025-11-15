import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgFor, NgClass, NgIf } from '@angular/common';
import { MenuService, MenuItem } from '../app/services/menu.service'; // Import MenuItem from menu.service
import { Server } from '../app/services/server';
import { SharedService } from '../app/services/permission.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, NgFor, NgClass, NgIf],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css']
})
export class Sidebar implements OnInit {
  @Output() toggle = new EventEmitter<boolean>();
  menus: MenuItem[] = [];
  isCollapsed = false;
  activeMenu: string | null = null;
  resourceUID: any;
  menuSummary: any[] = [];
  menuAll: any[] = [];
 

  constructor(public router: Router, private menuService: MenuService, private api: Server, private sharedService: SharedService) { }

  ngOnInit() {
    this.resourceUID = localStorage.getItem("ResourceUID");
   
    this.menuService.getMenus().subscribe(menus => {
      this.menus = menus;
    });
    this.api.getMenuConfigurationByResourceUID(this.resourceUID,).subscribe({
      next: (res) => {

        this.menuSummary = res.ResponseList;
        this.sharedService.setMenuSummary(this.menuSummary);

        if(this.menuSummary.length==0){
         
           this.router.navigate(['/dashboard']);
        }
      }
    });
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
 
    if (this.isCollapsed) {
      this.activeMenu = null; // Close submenus when collapsed
    }
    this.toggle.emit(this.isCollapsed);
 
  }

  toggleSubMenu(menuTitle: string) {
    this.activeMenu = this.activeMenu === menuTitle ? null : menuTitle;
  }

  isActiveRoutex(route: string): boolean {
    return this.router.url === route;
  }
  isActiveRoute(tagName: string): boolean {
  if (!tagName) return false;
  const normalizedTagName = tagName.startsWith('/') ? tagName : `/${tagName}`;
 // console.log(`Checking route: ${normalizedTagName}, Current URL: ${this.router.url}`);
  return this.router.isActive(normalizedTagName, { paths: 'subset', queryParams: 'ignored', fragment: 'ignored', matrixParams: 'ignored' });
}

  trackByFn(index: number, menu: MenuItem): string {
    return menu.title;
  }

  trackBySubFn(index: number, sub: MenuItem): string {
    return sub.title;
  }

  logHover(title: string) {
  //  console.log('Hovering over:', title);
      // this.isCollapsed = !this.isCollapsed;
  }
   logHover1() {
 
       this.toggleSidebar();
  }
}