import { Routes } from '@angular/router';
import { Dashboard } from './dashboard/dashboard';
import { Account } from './account/account';
import { Contact } from './contact/contact';
import { Deals } from './deals/deals';
import { Sidebar } from './sidebar/sidebar';
import { Topbar } from './topbar/topbar';
import { Login } from './login/login';
import { UserMaster } from './user-master/user-master';
import { ExcelComp } from './excel-comp/excel-comp';
import { Report } from './report/report';
import { Csrreport } from './report/csrreport/csrreport';
import { Activities } from './activities/activities';
import { Customervisit } from './activities/customervisit/customervisit';
import { CustomerVisInOutLog } from './activities/customer-vis-in-out-log/customer-vis-in-out-log';
import { EmployeeTracking } from './report/employee-tracking/employee-tracking';
import { UserRights } from './user-rights/user-rights';
import { BreadcrumbComponent } from './breadcrumb-component/breadcrumb-component';
import { LoginpasswordChange } from './loginpassword-change/loginpassword-change';
import { TravelReport } from './report/travel-report/travel-report';
import { Testcomp } from './testcomp/testcomp';
import { BusinessRealization } from './business-realization/business-realization';
import { Charttestcomponent } from './charttestcomponent/charttestcomponent';

export const routes: Routes = [
  { path: 'dashboard', component: Dashboard },
  { path: 'contacts', component: Contact },
  { path: 'usermaster', component: UserMaster },
  { path: 'excelComp', component: ExcelComp },
  { path: 'report', component: Report },
  { path: 'CSRreport', component: Csrreport },
  { path: 'activities', component: Activities },
  { path: 'customerVisit', component: Customervisit },
  { path: 'customerInOut', component: CustomerVisInOutLog },
  { path: 'employeeTracking', component: EmployeeTracking },
  { path: 'UserRights', component: UserRights },
  { path: 'breadcrumb', component: BreadcrumbComponent },
  { path: 'loginPwdChange', component: LoginpasswordChange },
  { path: 'TravelReport', component: TravelReport },
  { path: 'test', component: Testcomp },
  { path: 'businessRealization', component: BusinessRealization },
  { path: 'chartTest', component: Charttestcomponent },

  {
    path: 'contacts',
    component: Contact,   // parent
    children: [

      { path: 'account', component: Account }
    ]
  },
  { path: 'deals', component: Deals },
  { path: 'sidebar', component: Sidebar },
  { path: 'account', component: Account },
  { path: 'topbar', component: Topbar },
  { path: 'login', component: Login },
  // redirect empty path to dashboard
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // wildcard for 404
  { path: '**', redirectTo: 'login' }
];
