import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from '../../app-config.service';
@Injectable({
  providedIn: 'root'
})


export class Server {
  // private baseUrl = environment.apiUrl;
  //  private baseUrl = 'https://localhost:5001/api';

  //  private baseUrl = 'http://192.168.5.107:8090/api'; 

  // private baseUrl = "https://192.168.5.107:8090/api";
  private baseUrl = '/api';

  constructor(private http: HttpClient, private config: AppConfigService) { }
  // Generic GET
  get(endpoint: string, params?: any): Observable<any> {
    return this.http.get(`${this.config.apiUrl}/${endpoint}`, { params });
  }

  // Generic POST (still useful for other APIs)
  post(endpoint: string, body: any): Observable<any> {
    return this.http.post(`${this.config.apiUrl}/${endpoint}`, body);
  }



  put<T>(endpoint: string, data: any): Observable<T> {
    return this.http.put<T>(`${this.config.apiUrl}/${endpoint}`, data);
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.config.apiUrl}/${endpoint}`);
  }

  getCustomer(customerUID: number, resourceUID: number, startingRecord: any, noofRecords: any, customerName: any): Observable<any> {
    return this.get('Customer/GetCustomer', { CustomerUID: customerUID, ResourceUID: resourceUID, StartingRecord: startingRecord, NoofRecords: noofRecords, CustomerName: customerName });
  }
  getCustomerEdit(customerUID: number): Observable<any> {
    return this.get('Customer/GetCustomerByCustomerUID', { CustomerUID: customerUID });
  }
  getCustomerxx(customerUID: number): Observable<any> {
    return this.get('Customer/GetCustomer', { CustomerUID: customerUID });
  }
  // insertCustomer(data: any): Observable<any> {
  //   return this.http.post(`${this.baseUrl}/InsertCustomer`, data);
  //   return this.http.post('/api/Customer/InsertCustomer', data);
  // }

  insertCustomer(customerData: any): Observable<any> {
    console.log("into service,,,baseUrl", this.baseUrl)
    return this.http.post(`${this.config.apiUrl}/Customer/InsertCustomer`, customerData);
  }
  UpdateCustomer(customerData: any): Observable<any> {
    console.log("into service,,,baseUrl", this.baseUrl)
    return this.http.post(`${this.config.apiUrl}/Customer/UpdateCustomer`, customerData);
  }
  getContact(contactUID: number, resourceUID: number, startingRecord: any, noofRecords: any, contactName: any): Observable<any> {
    return this.get('Contact/GetContact', { ContactUID: contactUID, ResourceUID: resourceUID, StartingRecord: startingRecord, NoofRecords: noofRecords, ContactName: contactName });
  }

  getContactEdit(contactUID: number): Observable<any> {
    return this.get('Contact/GetContactByContactUID', { ContactUID: contactUID });
  }
  getContactx(contactUID: number): Observable<any> {
    return this.get('Contact/GetContact', { ContactUID: contactUID });
  }
  insertContact(contactData: any): Observable<any> {
    console.log("into service,,,baseUrl", this.baseUrl)
    return this.http.post(`${this.config.apiUrl}/Contact/InsertContact`, contactData);
  }
  UpdateContact(contactData: any): Observable<any> {
    console.log("into service,,,baseUrl", this.baseUrl)
    return this.http.post(`${this.config.apiUrl}/Contact/UpdateContact`, contactData);
  }

  getDealsxxxxxxxxx(dealUID: number): Observable<any> {
    return this.get('Deal/GetDeals', { DealUID: dealUID });
  }
  getDeals(dealStatusUID: number, divisionUID: number, subDivisionUID: number, leadGeneratorUID: number, saleOwnerUID: number, resourceUID: number, startingRecord: any, noofRecords: any, dealName: any): Observable<any> {
    return this.get('Deal/GetDeals', { DealStatusUID: dealStatusUID, DivisionUID: divisionUID, SubDivisionUID: subDivisionUID, LeadGeneratorUID: leadGeneratorUID, SaleOwnerUID: saleOwnerUID, ResourceUID: resourceUID, StartingRecord: startingRecord, NoofRecords: noofRecords, DealName: dealName });
  }
  getWonDealsForBusinessRealization(divisionUID: number, subDivisionUID: number, leadGeneratorUID: number, saleOwnerUID: number, resourceUID: number, startingRecord: any, noofRecords: any, dealName: any): Observable<any> {
    return this.get('Deal/GetWonDealsForBusinessRealization', { DivisionUID: divisionUID, SubDivisionUID: subDivisionUID, LeadGeneratorUID: leadGeneratorUID, SaleOwnerUID: saleOwnerUID, ResourceUID: resourceUID, StartingRecord: startingRecord, NoofRecords: noofRecords, DealName: dealName });
  }
  getDealsCountSummary(divisionUID: number, subDivisionUID: number, leadGeneratorUID: number, saleOwnerUID: number, resourceUID: number, dealName: any): Observable<any> {
    return this.get('Deal/GetDealsSummary', { DivisionUID: divisionUID, SubDivisionUID: subDivisionUID, LeadGeneratorUID: leadGeneratorUID, SaleOwnerUID: saleOwnerUID, ResourceUID: resourceUID, DealName: dealName });
  }
    getSalesFunnelData(divisionUID: number, subDivisionUID: number, leadGeneratorUID: number, saleOwnerUID: number, resourceUID: number): Observable<any> {
    return this.get('Report/GetSalesFunnelData', { DivisionUID: divisionUID, SubDivisionUID: subDivisionUID, LeadGeneratorUID: leadGeneratorUID, SaleOwnerUID: saleOwnerUID, ResourceUID: resourceUID });
  }
  getDealsByDealUID(dealUID: number): Observable<any> {
    return this.get('Deal/GetDealsByDealUID', { DealUID: dealUID });
  }
  insertDeal(dealData: any): Observable<any> {
    console.log("into service,,,baseUrl", this.baseUrl)
    return this.http.post(`${this.config.apiUrl}/Deal/InsertDeal`, dealData);
  }
  updateDeal(dealData: any): Observable<any> {
    console.log("into service,,,baseUrl", this.baseUrl)
    return this.http.post(`${this.config.apiUrl}/Deal/UpdateDeal`, dealData);
  }
  getDealStage(dealUID: number): Observable<any> {
    return this.get('Deal/GetDealStagesByDealUID', { DealUID: dealUID });
  }
  updateDealStage(dealData: any): Observable<any> {
    return this.http.post(`${this.config.apiUrl}/Deal/UpdateDealStages`, dealData);
  }
  updateBusinessRealization(dealData: any): Observable<any> {
    return this.http.post(`${this.config.apiUrl}/Deal/UpdateBusinessRealization`, dealData);
  }

  //user master
  getResourcesx(resourceUID: number): Observable<any> {
    return this.get('Resource/GetResources', { ResourceUID: resourceUID });
  }
  getResources(resourceUID: number, loginResourceUID: any, startingRecord: any, noofRecords: any, resourceName: any): Observable<any> {
    return this.get('Resource/GetResources', { ResourceUID: resourceUID, LoginResourceUID: loginResourceUID, StartingRecord: startingRecord, NoofRecords: noofRecords, ResourceName: resourceName });
  }
  getResourcesEdit(resourceUID: number): Observable<any> {
    return this.get('Resource/GetResourcesByResourceUID', { ResourceUID: resourceUID });
  }
  insertResources(resourceData: any): Observable<any> {
    console.log("into service,,,baseUrl", this.baseUrl)
    return this.http.post(`${this.config.apiUrl}/Resource/InsertResource`, resourceData);
  }
  updateResources(resourceData: any): Observable<any> {
    console.log("into service,,,baseUrl", this.baseUrl)
    return this.http.post(`${this.config.apiUrl}/Resource/UpdateResource`, resourceData);
  }




  getCargoTypeLookup(): Observable<any> {
    return this.get('Lookup/GetCargoTypeLookup');
  }
  // getContactLookup(): Observable<any> {
  //   return this.get('Lookup/GetContactLookup');
  // }

  getContactLookup(customerUID: number, resourceUID: any): Observable<any> {
    return this.get('Lookup/GetContactLookup', { CustomerUID: customerUID, ResourceUID: resourceUID });
  }

  getDealStagesLookup(): Observable<any> {
    return this.get('Lookup/GetDealStages');
  }
  getDivisionLookup(): Observable<any> {
    return this.get('Lookup/GetDivisionLookup');
  }
  getIndustryTypeLookup(): Observable<any> {
    return this.get('Lookup/GetIndustryTypeLookup');
  }
  getSubDivisionLookup(divisionUID: any): Observable<any> {
    return this.get('Lookup/GetSubDivisionLookup', { DivisionUID: divisionUID });
  }

  getAccountLookup(): Observable<any> {
    return this.get('Lookup/GetAccountLookup');
  }
  getBranchLookup(divisionUID: any): Observable<any> {
    return this.get('Lookup/GetBranchLookup', { DivisionUID: divisionUID });
  }
  getDesignationLookup(): Observable<any> {
    return this.get('Lookup/GetDesignationLookup');
  }
  getBusinessLocationLookup(): Observable<any> {
    return this.get('Lookup/GetBusinessLocationLookup');
  }
  getSourceLookup(): Observable<any> {
    return this.get('Lookup/GetSourceLookup');
  }
  getLossReasonLookup(): Observable<any> {
    return this.get('Lookup/GetLossReasonLookup');
  }


  getResourceLookup(): Observable<any> {
    return this.get('Lookup/GetResourceLookup');
  }
  getWorkingLocationLookup(): Observable<any> {
    return this.get('Lookup/GetWorkingLocationLookup');
  }
  getCountryLookup(): Observable<any> {
    return this.get('Lookup/GetCountryLookup');
  }
  getStateLookup(): Observable<any> {
    return this.get('Lookup/GetStateLookup');
  }
  getCityLookup(): Observable<any> {
    return this.get('Lookup/GetCityLookup');
  }




  getUserByUserTypeLookup(userType: number): Observable<any> {
    return this.get('Lookup/GetUserByUserType', { UserType: userType });
  }

  getEmployeeTrackingDetailsx(divisionUID: number, visitDate: string, resourceUID: any): Observable<any> {
    return this.get('CustomerVisit/GetEmployeeTrackingDetails', { DivisionUID: divisionUID, VisitDate: visitDate, ResourceUID: resourceUID });
  }
  getEmployeeTrackingDetails(divisionUID: number, visitDate: string, resourceUID: any, startingRecord: any, noofRecords: any): Observable<any> {
    return this.get('CustomerVisit/GetEmployeeTrackingDetails', { DivisionUID: divisionUID, VisitDate: visitDate, ResourceUID: resourceUID, StartingRecord: startingRecord, NoofRecords: noofRecords });
  }
  getTravelLogDetails(divisionUID: number, visitedByUID: any, visitDate_From: any, visitDate_To: any, resourceUID: any, startingRecord: any, noofRecords: any): Observable<any> {
    return this.get('CustomerVisit/GetTravelLogDetails', { DivisionUID: divisionUID, VisitedByUID: visitedByUID, VisitDate_From: visitDate_From, VisitDate_To: visitDate_To, ResourceUID: resourceUID, StartingRecord: startingRecord, NoofRecords: noofRecords });
  }

  getMenuConfigurationByResourceUID(resourceUID: number): Observable<any> {
    return this.get('Home/GetMenuConfigurationByResourceUID', { ResourceUID: resourceUID });
  }
  getUserMenuRightsByResourceUID(resourceUID: number): Observable<any> {
    return this.get('Home/GetUserMenuRightsByResourceUID', { ResourceUID: resourceUID });
  }


  insertCustomerVisitLog(customerVisitData: any): Observable<any> {
    //  console.log("into service,,,baseUrl", this.baseUrl)
    return this.http.post(`${this.config.apiUrl}/CustomerVisit/InsertCustomerVisitLog`, customerVisitData);
  }
  getCustomerVisitData(visitedByECode: any): Observable<any> {
    return this.get('CustomerVisit/GetOpenCustomerVisit', { VisitedByECode: visitedByECode });
  }
  getRecentCustomerVisit(visitedByECode: any): Observable<any> {
    return this.get('CustomerVisit/GetRecentCustomerVisit', { VisitedByECode: visitedByECode });
  }
  updateCustomerVisitLog(customerVisitLogUID: any, latitude: any, longitude: any, locationName: any, address: any, checkOutTime: any): Observable<any> {
    //  console.log("into service,,,baseUrl", this.baseUrl)
    return this.http.post(`${this.config.apiUrl}/CustomerVisit/UpdateCustomerVisitLog`,
      { CustomerVisitLogUID: customerVisitLogUID, Latitude_Out: latitude, Longitude_Out: longitude, LocationName_Out: locationName, Address_Out: address, CheckOutTime: checkOutTime });
  }

  updateUserMenuRights(resourceUID: any, menuPermissions: any): Observable<any> {
    //  console.log("into service,,,baseUrl", this.baseUrl)
    return this.http.post(`${this.config.apiUrl}/Home/UpdateUserMenuRights`,
      { ResourceUID: resourceUID, MenuPermissions: menuPermissions });
  }

  updateUserPassword(userID: any, oldPassword: any, newPassword: any, confirmNewPassword: any): Observable<any> {
    //  console.log("into service,,,baseUrl", this.baseUrl)
    return this.get('Home/UpdateUserPassword',
      { UserID: userID, OldPassword: oldPassword, NewPassword: newPassword, ConfirmNewPassword: confirmNewPassword });
  }

  getVisitedCustomerList(visitedByUD: any, visitDate: any): Observable<any> {
    return this.get('CustomerVisit/GetVisitedCustomerList', { VisitedByUD: visitedByUD, VisitDate: visitDate });
  }
  insertCustomerVisit(data: any): Observable<any> {
    return this.http.post(`${this.config.apiUrl}/CustomerVisit/InsertCustomerVisit`, data);
  }
  updateCustomerVisit(data: any): Observable<any> {
    return this.http.post(`${this.config.apiUrl}/CustomerVisit/UpdateCustomerVisit`, data);
  }

  getCustomerVisitByTravelLogUID(customerVisitLogUID: any): Observable<any> {
    return this.get('CustomerVisit/GetCustomerVisitByTravelLogUID', { CustomerVisitLogUID: customerVisitLogUID });
  }

  getDashBoardOverviewSummary(divisionUID: number, subDivisionUID: number, leadGeneratorUID: number, saleOwnerUID: number, resourceUID: number): Observable<any> {
    return this.get('Report/GetDashBoardOverviewSummary', { DivisionUID: divisionUID, SubDivisionUID: subDivisionUID, LeadGeneratorUID: leadGeneratorUID, SaleOwnerUID: saleOwnerUID, ResourceUID: resourceUID });
  }
    getDashBoardOverviewDetails(divisionUID: number, subDivisionUID: number, leadGeneratorUID: number, saleOwnerUID: number, resourceUID: number,category:any, startingRecord: any, noofRecords: any): Observable<any> {
    return this.get('Report/GetDashBoardOverviewDetails', { DivisionUID: divisionUID, SubDivisionUID: subDivisionUID, LeadGeneratorUID: leadGeneratorUID, SaleOwnerUID: saleOwnerUID, ResourceUID: resourceUID,Category:category,StartingRecord:startingRecord,NoofRecords:noofRecords });
  }
  getExportDealsyyyyy(dealStatusUID: any, divisionUID: any, subDivisionUID: any, leadGeneratorUID: any,
    saleOwnerUID: any, resourceUID: any, dealName: any) {
    return this.get('Deal/ExportDeals', { DealStatusUID: dealStatusUID, DivisionUID: divisionUID, SubDivisionUID: subDivisionUID, LeadGeneratorUID: leadGeneratorUID, SaleOwnerUID: saleOwnerUID, ResourceUID: resourceUID, DealName: dealName });

  }

  // In your API service
  getExportDeals(filters: any): Observable<any> {
    return this.get(`Deal/ExportDeals`, filters);
  }







  // Helper for JSON headers
  private jsonHeaders() {
    return {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    };
  }
}
