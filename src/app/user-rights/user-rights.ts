
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, AbstractControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { Server } from '../app/services/server';
import { SharedService } from '../app/services/permission.service';

interface MenuPermission {
  MenuName: string;
  MenuUID: any;
  IsEnable: boolean;
  IsVisible: boolean;
  IsAdd: boolean;
  IsEdit: boolean;
  IsDelete: boolean;
  IsUpload: boolean;
  IsDownload: boolean;
  SubMenuList?: SubMenu[];
}

interface SubMenu {
  MenuName: string;
  MenuUID: any;
  IsEnable: boolean;
  IsVisible: boolean;
  IsAdd: boolean;
  IsEdit: boolean;
  IsDelete: boolean;
  IsUpload: boolean;
  IsDownload: boolean;
}

interface Employee {
  ResourceUID: number;
  ResourceName: string;
}

@Component({
  selector: 'app-user-rights',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgSelectModule],
  templateUrl: './user-rights.html',
  styleUrls: ['./user-rights.css']
})
export class UserRights implements OnInit {
  showEmpTracking!: FormGroup;
  userRightResult: MenuPermission[] = [];
  employeeResult: Employee[] = [];
  ResourceUIDValue = 0;
  menuSummary: any;
  menuSummaryAdd: any;
  menuSummaryDelete: any;
  menuSummaryEdit: any;
  menuSummaryEnable: any;
  menuSummaryVisible: any;
  menuSummaryDownload: any;

  constructor(private fb: FormBuilder, private api: Server, private sharedService: SharedService) { }

  ngOnInit(): void {
    this.sharedService.menuSummary$.subscribe(data => {

      if (data && data.length > 2) {   // ✅ check that data exists and has at least 3 items
        this.menuSummary = data[1].SubMenuList;
        // console.log('this.menuSummary', this.menuSummary);
        this.menuSummaryAdd = this.menuSummary[3].IsAdd;
        this.menuSummaryDelete = this.menuSummary[3].IsDelete;
        this.menuSummaryEdit = this.menuSummary[3].IsEdit;
        this.menuSummaryEnable = this.menuSummary[3].IsEnable;
        this.menuSummaryVisible = this.menuSummary[3].IsVisible;
        this.menuSummaryDownload = this.menuSummary[3].IsDownload;

      } else {
        // console.warn('menuSummary data not available or insufficient length', data);
      }

    });
    this.showEmpTracking = this.fb.group({
      ResourceUID: [0],
      menuPermissions: this.fb.array([])
    });

    this.api.getResourceLookup().subscribe({
      next: (res) => {
        this.employeeResult = res.ResponseList || [];
      },
      error: (err) => {
        console.error('Error fetching resources:', err);
        alert('Failed to load employee data.');
      }
    });
    this.getUserRightsDetails();
  }

  get menuPermissions(): FormArray {
    return this.showEmpTracking.get('menuPermissions') as FormArray;
  }

  get menuPermissionControls(): FormGroup[] {
    return this.menuPermissions.controls as FormGroup[];
  }

  onResourceChange(value: Employee | null) {
    this.ResourceUIDValue = value?.ResourceUID ?? 0;
  }

  onClearResourceChange() {
    this.ResourceUIDValue = 0;
    this.menuPermissions.clear();
    this.showEmpTracking.patchValue({ ResourceUID: 0 });
  }

  getUserRightsDetails() {

    this.api.getUserMenuRightsByResourceUID(this.ResourceUIDValue).subscribe({
      next: (res) => {
        this.userRightResult = res.ResponseList || [];
        this.loadPermissions(this.userRightResult);
      },
      error: (err) => {
        console.error('Error fetching permissions:', err);
        alert('Failed to load permissions.');
      }
    });
  }

  loadPermissions(rightsData: MenuPermission[]) {
    this.menuPermissions.clear();

    rightsData.forEach(menu => {
      const submenuArray = this.fb.array(
        (menu.SubMenuList || []).map((sub: SubMenu) =>
          this.fb.group({
            MenuName: [sub.MenuName],
            IsEnable: [sub.IsEnable],
            IsVisible: [sub.IsVisible],
            IsAdd: [sub.IsAdd],
            IsEdit: [sub.IsEdit],
            IsDelete: [sub.IsDelete],
            IsDownload: [sub.IsDownload],
            IsUpload: [sub.IsUpload],
            MenuUID: [sub.MenuUID],
          })
        )
      );

      const menuGroup = this.fb.group({
        MenuName: [menu.MenuName],
        IsEnable: [menu.IsEnable],
        IsVisible: [menu.IsVisible],
        IsAdd: [menu.IsAdd],
        IsEdit: [menu.IsEdit],
        IsDelete: [menu.IsDelete],
        IsUpload: [menu.IsUpload],
        IsDownload: [menu.IsDownload],
        MenuUID: [menu.MenuUID],
        SubMenuList: submenuArray
      });

      this.menuPermissions.push(menuGroup);
    });
  }

  savePermissions() {
    if (!this.ResourceUIDValue) {
      alert('Please select a user.');
      return;
    }

    const payload = {
      ResourceUID: this.ResourceUIDValue,
      menuPermissions: this.showEmpTracking.value.menuPermissions
    };

    this.api.updateUserMenuRights(this.ResourceUIDValue, this.showEmpTracking.value.menuPermissions).subscribe({
      next: (res) => {
        alert('Permissions saved successfully!');
      },
      error: (err) => {
        console.error('Error saving permissions:', err);
        alert('Failed to save permissions.');
      }
    });
  }

  getRowSpan(menu: AbstractControl): number {
    const subMenuList = menu.get('SubMenuList') as FormArray;
    return subMenuList.controls.length > 0 ? subMenuList.controls.length + 1 : 1;
  }

  getSubMenuControls(menu: AbstractControl): FormArray {
    return menu.get('SubMenuList') as FormArray;
  }
}
