import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterModule } from '@angular/router';

import { CommonModule } from '@angular/common';
import { Modal } from 'bootstrap';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, FormControl, Validators, FormsModule } from '@angular/forms';
import { Server } from '../../app/services/server';
import { HttpClient } from '@angular/common/http';
import * as bootstrap from 'bootstrap';
import { NgSelectModule } from '@ng-select/ng-select';


@Component({
  selector: 'app-customer-vis-in-out-log',
  imports: [RouterModule, CommonModule, ReactiveFormsModule, FormsModule, NgSelectModule],
  templateUrl: './customer-vis-in-out-log.html',
  styleUrl: './customer-vis-in-out-log.css'
})
export class CustomerVisInOutLog {
  loading = false;

  loadingCheckIn = false;   // ✅ check-in enabled initially
  loadingCheckOut = false;   // ✅ check-out disabled initially



  getAccountLookupList: any;
  customerVisitInOutForm: FormGroup;
  private modalRef?: Modal;
  locationData: any;
  typevalue: string = '';
  toastMessage = '';
  IndateValue: any;
  OutdateValue: any;
  CustomerVisitData: any;
  CustomerRecentVisitData: any;
  visitCode: any;
  customerChangeValue: any;
  customerFlag: boolean = false;
  customerChangeValues: any;
  customerrName: any;
  checkInTime: any;
  LocationnName: any;
  CustomerRecentVisitDataLength: any;
  resourceID: any;
  resourceName: any;
  EmployeeDetails: any;
  displayName: any;
  locationName: any;
  Latitude_output: any;
  Longitude_output: any;
  LocalName_output: any;
  Address_output: any;


  constructor(private fb: FormBuilder, private api: Server, private http: HttpClient, private router: Router) {
    this.modalRef?.hide();
    const today = new Date().toISOString().split('T')[0];

    const now = new Date().toISOString();
    ;
    this.resourceID = localStorage.getItem('ResourceCode');
    this.resourceName = localStorage.getItem('ResourceName');
    this.EmployeeDetails = `${this.resourceID}(${this.resourceName})`;


    this.customerVisitInOutForm = this.fb.group({
      VisitedByECode: [this.resourceID],
      VisitDate: [today],
      CustomerUID: [0],
      IsAdhocCustomer: [false],
      CustomerName: [''],

      Latitude: [''],
      Longitude: [''],
      LocationName: [''],
      Address: [''],
      CheckInTime: [now],
      CheckOutTime: [now],
      CustomerVisitLogUID: [0],


    });

    this.getLookupList();

    this.visitedBy(this.resourceID);
    this.getRecentCusVisit(this.resourceID)





  }
  CustomerField1(event: any) {
    this.customerChangeValue = event.target.Checked;
    // console.log("this.customerChangeValue-checked", this.customerChangeValue);
    this.customerChangeValues = this.customerVisitInOutForm.get('IsAdhocCustomer')?.value;
    // console.log("this.customerChangeValue-checked-form", this.customerChangeValues);
    if (this.customerChangeValues) {
      this.customerFlag = true;

    } else {
      this.customerFlag = false;

    }

  }
  CustomerField(event: any) {
    this.customerChangeValue = event.target.value?.trim();
    //  console.log("this.customerChangeValue", this.customerChangeValue)
    if (this.customerChangeValue) {
      this.customerFlag = true;

    } else {
      this.customerFlag = false;

    }

  }
  showToast(toastId: string) {
    const toastEl = document.getElementById(toastId);
    if (toastEl) {
      const toast = new bootstrap.Toast(toastEl);
      toast.show();
    }
  }


  getLocation1(type: 'checkin' | 'checkout'): boolean {
    var visitByEcode = this.customerVisitInOutForm.get('VisitedByECode')?.value;
    const isAdhoc = this.customerVisitInOutForm.value.IsAdhocCustomer;
    // console.log("isAdhoc",isAdhoc)

    if (isAdhoc && !this.customerVisitInOutForm.value.CustomerName) {
      alert("Customer Name is required for Adhoc!");
      return false;
    }

    if (!isAdhoc && (!this.customerVisitInOutForm.value.CustomerUID || this.customerVisitInOutForm.value.CustomerUID == 0)) {
      alert("Please select a Customer!");
      return false;
    }
    if (!visitByEcode) {
      this.toastMessage = '❌ Error: Missing Visited By!';
      this.loading = false; // stop loader ✅
      this.showToast('errorToast'); // ❌ Error toast
      return false;

    } else {
      this.loading = true; // show loader if you have spinner
      this.typevalue = type;


      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            // Call reverse geocoding API
            this.http.get<any>(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
              .subscribe({
                next: (data) => {
                  const city = data.address.city || data.address.suburb || '';
                  const state = data.address.state || '';
                  const country = data.address.country || '';
                  this.locationData = data;
                  // console.log('City:', city, 'State:', state, 'Country:', country);
                  // console.log('Latitude:', data.lat);
                  // console.log('Longitude:', data.lon);
                  // console.log('Address:', data.display_name);

                  this.loading = false; // stop loader ✅
                  const today = new Date().toISOString().split('T')[0];
                  if (type === 'checkin') {
                    this.IndateValue = today;
                    this.OutdateValue = null;

                  } else {
                    this.IndateValue = null;
                    this.OutdateValue = today;

                  }

                  this.customerVisitInOutForm.patchValue({

                    Latitude: data.lat || '',
                    Longitude: data.lon || '',
                    LocationName: data.name || '',
                    Address: data.display_name || '',
                    CheckInTime: this.IndateValue || null,
                    CheckOutTime: this.OutdateValue || null,
                    // CustomerVisitLogUID: data.CustomerVisitLogUID || 0,
                    // CustomerUID: data.CustomerUID || 0,
                  });
                  // ✅ Toggle logic after success
                  if (type === 'checkin') {
                    // this.loadingCheckIn = true;   // disable check-in
                    // this.loadingCheckOut = false; // enable check-out
                    this.toastMessage = '✅ Success: Check-In saved successfully!';
                  } else {
                    // this.loadingCheckOut = true;  // disable check-out
                    // this.loadingCheckIn = false;  // enable check-in
                    this.toastMessage = '✅ Success: Check-Out saved successfully!'
                  }

                  // this.showToast('successToast'); // ✅ Success toast
                  console.log('City:', city, 'State:', state, 'Country:', country);

                  if (type === 'checkin') {
                    this.insertVisit();

                    //  this.getRecentCusVisit(this.visitCode);
                    this.customerFlag = false;
                    this.CustomerRecentVisitData = [];
                    this.CustomerRecentVisitDataLength = 0;

                  } else {
                    this.updateVisit();
                    // this.getRecentCusVisit(this.visitCode);
                    this.customerFlag = false;
                    this.CustomerRecentVisitData = [];
                    this.CustomerRecentVisitDataLength = 0;

                  }

                },
                error: (err) => {
                  console.error('API Error:', err);
                  this.loading = false; // stop loader ✅
                  this.toastMessage = '❌ Error: Could not save location!';
                  this.showToast('errorToast'); // ❌ Error toast

                }
              });
          },
          (error) => {
            console.error('Geolocation error:', error);
            this.toastMessage = '❌ Error: Could not fetch location!';
            this.loading = false; // stop loader ✅
            this.showToast('errorToast'); // ❌ Error toast
          }
        );

      } else {
        console.error('Geolocation is not supported by this browser.');
        this.toastMessage = '❌ Error: Geolocation not supported!';
        this.showToast('errorToast');
      }
      return true;

    }






  }
  logout() {
    localStorage.clear();
    sessionStorage.clear();
    this.customerVisitInOutForm.reset();

    // Redirect to login page
    this.router.navigate(['/login']);

  }

  getLocation(type: 'checkin' | 'checkout'): boolean {
    var visitByEcode = this.customerVisitInOutForm.get('VisitedByECode')?.value;
    const isAdhoc = this.customerVisitInOutForm.value.IsAdhocCustomer;
    if (isAdhoc && !this.customerVisitInOutForm.value.CustomerName) {
      alert("Customer Name is required for Adhoc!");
      return false;
    }

    if (!isAdhoc && (!this.customerVisitInOutForm.value.CustomerUID || this.customerVisitInOutForm.value.CustomerUID == 0)) {
      alert("Please select a Customer!");
      return false;
    }
    if (!this.resourceID) {
      this.toastMessage = '❌ Error: Missing Visited By!';
      this.loading = false; // stop loader ✅
      this.showToast('errorToast'); // ❌ Error toast
      return false;

    } else {
      this.loading = true; // show loader if you have spinner
      this.typevalue = type;


      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            // Call reverse geocoding API
            this.http.get<any>(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
            ).subscribe(res => {
              console.log(res);
              const city = res.address.city || res.address.suburb || '';
              const state = res.address.state || '';
              const country = res.address.country || '';
              this.locationData = res;
              // console.log('City:', city, 'State:', state, 'Country:', country);
              // console.log('Latitude:', res.lat);
              // console.log('Longitude:', res.lon);
              // console.log('Address:', res.display_name);
              this.displayName = res.display_name;
              this.locationName = res.name;

              this.loading = false; // stop loader ✅
              const today = new Date().toISOString().split('T')[0];
              if (type === 'checkin') {
                this.IndateValue = today;
                this.OutdateValue = null;

              } else {
                this.IndateValue = null;
                this.OutdateValue = today;

              }

              this.customerVisitInOutForm.patchValue({

                Latitude: res.lat || '',
                Longitude: res.lon || '',
                LocationName: res.name || '',
                Address: res.display_name || '',
                CheckInTime: this.IndateValue || null,
                CheckOutTime: this.OutdateValue || null,
                // CustomerVisitLogUID: data.CustomerVisitLogUID || 0,
                // CustomerUID: data.CustomerUID || 0,
              });
              // ✅ Toggle logic after success
              if (type === 'checkin') {
                // this.loadingCheckIn = true;   // disable check-in
                // this.loadingCheckOut = false; // enable check-out
                this.toastMessage = '✅ Success: Check-In saved successfully!';
              } else {
                // this.loadingCheckOut = true;  // disable check-out
                // this.loadingCheckIn = false;  // enable check-in
                this.toastMessage = '✅ Success: Check-Out saved successfully!'
              }

              // this.showToast('successToast'); // ✅ Success toast
              console.log('City:', city, 'State:', state, 'Country:', country);

              if (type === 'checkin') {
                this.insertVisit();
                // this.getRecentCusVisit(this.resourceID);

                this.customerFlag = false;
                this.CustomerRecentVisitData = [];
                this.CustomerRecentVisitDataLength = 0;

              } else {
                this.updateVisit();
                // this.getRecentCusVisit(this.resourceID);
                this.customerFlag = false;
                this.CustomerRecentVisitData = [];
                this.CustomerRecentVisitDataLength = 0;

              }


            });
          },
          (error) => {
            console.error('Geolocation error:', error);
            this.toastMessage = '❌ Error: Could not fetch location!';
            this.loading = false; // stop loader ✅
            this.showToast('errorToast'); // ❌ Error toast
          }
        );




      } else {
        console.error('Geolocation is not supported by this browser.');
        this.toastMessage = '❌ Error: Geolocation not supported!';
        this.showToast('errorToast');
      }
      return true;

    }
  }


  insertVisit() {


    const now2 = new Date();

    const formatted =
      now2.getFullYear() + "-" +
      String(now2.getMonth() + 1).padStart(2, "0") + "-" +
      String(now2.getDate()).padStart(2, "0") + "T" +
      String(now2.getHours()).padStart(2, "0") + ":" +
      String(now2.getMinutes()).padStart(2, "0") + ":" +
      String(now2.getSeconds()).padStart(2, "0") + "." +
      String(Math.floor(now2.getMilliseconds() / 10)).padStart(2, "0");

    console.log(formatted);
    this.customerVisitInOutForm.patchValue({


      CheckInTime: formatted,
      CheckOutTime: null,

    });
    // console.log("this.customerVisitInOutForm.value", this.customerVisitInOutForm.value);
    this.customerrName = this.customerVisitInOutForm.value.CustomerName;
    this.api.insertCustomerVisitLog(this.customerVisitInOutForm.value).subscribe({
      next: (res) => {
        console.log('Travel Details Updated Successfully:', res);
        this.toastMessage = '✅ Checkin:Success!';
        this.showToast('successToast'); // ✅ Success toast
        // alert('Deal updated successfully!');
        this.customerVisitInOutForm.reset(); // clear form after success (optional)
        this.modalRef?.hide();
        this.loadingCheckIn = false;
        this.loadingCheckOut = false;
        const today = new Date().toISOString().split('T')[0];
        this.customerVisitInOutForm.reset({
          VisitDate: today,   // keep today as default
          CustomerUID: 0,
          IsAdhocCustomer: false,
          CustomerName: '',
          VisitedByECode: this.resourceID,
          CustomerVisitLogUID: 0          // reset dropdown to placeholder,

        });

        this.getRecentCusVisit(this.resourceID);
        this.visitedBy(this.resourceID);
        // this.submitted = false;
        // this.loading = false;

      },
      error: (err) => {
        console.error('Error inserting customer:', err);
        // alert('Failed to Update customer, Fill all values');
        this.toastMessage = '❌ Checkin:Failed!';
        this.showToast('errorToast'); // ❌ Error toast
      }
    });

  }
  updateVisit() {

    // const now = new Date().toISOString();
    // console.log("now", now);
    // const now1 = new Date().toLocaleString();
    // console.log("now1", now1);
    const now2 = new Date();
    const formatted =
      now2.getFullYear() + "-" +
      String(now2.getMonth() + 1).padStart(2, "0") + "-" +
      String(now2.getDate()).padStart(2, "0") + "T" +
      String(now2.getHours()).padStart(2, "0") + ":" +
      String(now2.getMinutes()).padStart(2, "0") + ":" +
      String(now2.getSeconds()).padStart(2, "0") + "." +
      String(Math.floor(now2.getMilliseconds() / 10)).padStart(2, "0");

    console.log(formatted);


    this.customerVisitInOutForm.patchValue({

      CheckInTime: null,
      CheckOutTime: formatted,

    });

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          // Call reverse geocoding API
          this.http.get<any>(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
          ).subscribe(res => {
            console.log(res);
            const city = res.address.city || res.address.suburb || '';
            const state = res.address.state || '';
            const country = res.address.country || '';
            this.locationData = res;
            // console.log('City:', city, 'State:', state, 'Country:', country);
            // console.log('Latitude:', res.lat);
            // console.log('Longitude:', res.lon);
            // console.log('Address:', res.display_name);
            this.Latitude_output = res.lat;
            this.Longitude_output = res.lon;
            this.LocalName_output = res.name;
            this.Address_output = res.display_name;

             this.api.updateCustomerVisitLog(this.customerVisitInOutForm.value.CustomerVisitLogUID,
            this.Latitude_output, this.Longitude_output, this.LocalName_output, this.Address_output, formatted).subscribe({
              next: (res) => {
                //  console.log('Travel Details Updated Successfully:', res);
                this.toastMessage = '✅ Success: Checked Out !';
                this.showToast('successToast'); // ✅ Success toast
                // alert('Deal updated successfully!');
                this.customerVisitInOutForm.reset(); // clear form after success (optional)
                const today = new Date().toISOString().split('T')[0];
                this.customerVisitInOutForm.reset({
                  VisitDate: today,   // keep today as default
                  CustomerUID: 0,           // reset dropdown to placeholder
                  CustomerVisitLogUID: 0,
                  IsAdhocCustomer: false,
                  CustomerName: '',
                  VisitedByECode: this.resourceID,

                });

                this.modalRef?.hide();
                // this.loadingCheckIn = false;
                // this.loadingCheckOut = false;
                this.checkInTime = '';
                this.LocationnName = '';
                this.CustomerRecentVisitData = [];


                this.getRecentCusVisit(this.resourceID);
                this.visitedBy(this.resourceID);


                // this.submitted = false;
                // this.loading = false;

              },
              error: (err) => {
                console.error('Error inserting customer:', err);
                // alert('Failed to Update customer, Fill all values');
                this.toastMessage = '❌ Error:  Checked Out !!';
                this.showToast('errorToast'); // ❌ Error toast
              }
            });

          });
         

        },
        (error) => {
          console.error('Geolocation error:', error);
          this.toastMessage = '❌ Error: Could not fetch location!';
          this.loading = false; // stop loader ✅
          this.showToast('errorToast'); // ❌ Error toast
        }
      );





    } else {
      console.error('Geolocation is not supported by this browser.');
      this.toastMessage = '❌ Error: Geolocation not supported!';
      this.showToast('errorToast');
    }




  }
  visitedBy(VisitedByECode: any) {
    this.loadingCheckIn = false;   // enable check-in
    this.loadingCheckOut = false; // disable check-out
    // this.loadingCheckIn = true;   // disable check-in
    // this.loadingCheckOut = false; // enable check-out
    this.visitCode = VisitedByECode;
    this.api.getCustomerVisitData(VisitedByECode).subscribe({
      next: (res) => {
        console.log('Travel Details Updated Successfully:', res);
        this.CustomerVisitData = res.ResponseList;
        if (res.ResponseList && res.ResponseList.length > 0) {
          this.loadingCheckIn = true;   // disable check-in
          this.loadingCheckOut = false; // enable check-out


          //  console.log('this.CustomerVisitData', this.CustomerVisitData);
          //  console.log("res.VisitedByECode",res.VisitedByECode)
          //    console.log("res.ResponseList.VisitedByECode",res.ResponseList.VisitedByECode)
          //     console.log("res.ResponseList[0].VisitedByECode",res.ResponseList[0].VisitedByECode)

          // const checkInTime = res.ResponseList[0].CheckInTime ? res.ResponseList[0].CheckInTime.split('T')[0] : '';
          const checkInTime = res.ResponseList[0].CheckInTime ? new Date(res.ResponseList[0].CheckInTime).toISOString().split('T')[0] : '';
          const checkOutTime = res.ResponseList[0].CheckOutTime ? new Date(res.ResponseList[0].CheckOutTime).toISOString().split('T')[0] : '';
          this.checkInTime = res.ResponseList[0].CheckInTime ? res.ResponseList[0].CheckInTime : '';
          this.LocationnName = res.ResponseList[0].LocationName ? res.ResponseList[0].LocationName : '';;

          const visitTime = res.ResponseList[0].VisitDate ? res.ResponseList[0].VisitDate.split('T')[0] : '';
          // this.customerFlag = !!res.ResponseList[0].IsAdhocCustomer;
          if (res.ResponseList[0].IsAdhocCustomer == true) {
            this.customerFlag = true;
          } else {
            this.customerFlag = false;
          }
          this.customerVisitInOutForm.patchValue({

            VisitedByECode: res.ResponseList[0].VisitedByECode || '',
            VisitDate: visitTime || '',
            CustomerUID: res.ResponseList[0].CustomerUID || 0,
            IsAdhocCustomer: res.ResponseList[0].IsAdhocCustomer || false,
            CustomerName: res.ResponseList[0].CustomerName || '',
            Latitude: res.ResponseList[0].Latitude || '',

            Longitude: res.ResponseList[0].Longitude || '',
            LocationName: res.ResponseList[0].LocationName || '',
            Address: res.ResponseList[0].Address || '',
            CheckInTime: res.ResponseList[0].CheckInTime || '',
            CheckOutTime: res.ResponseList[0].CheckOutTime || null,
            CustomerVisitLogUID: res.ResponseList[0].CustomerVisitLogUID || 0,

          });



          const data = res.ResponseList[0];

          if (!data.CheckInTime) {
            // No check-in yet → enable check-in
            this.loadingCheckIn = false;
            this.loadingCheckOut = true;
          } else if (data.CheckInTime && !data.CheckOutTime) {
            // Checked in but not checked out → enable check-out
            this.loadingCheckIn = true;
            this.loadingCheckOut = false;
          } else {
            // Already checked in & checked out → disable both
            this.loadingCheckIn = true;
            this.loadingCheckOut = true;
          }

          this.loadingCheckIn = true;   // enable check-in
          this.loadingCheckOut = false;


        }
        else {
          this.customerFlag = false;
          this.loadingCheckIn = false;   // enable check-in
          this.loadingCheckOut = true; // disable check-out
          this.checkInTime = '';
          this.LocationnName = '';
        }

        // this.submitted = false;
        // this.loading = false;

      },
      error: (err) => {
        console.error('Error inserting customer:', err);
        // alert('Failed to Update customer, Fill all values');
        // this.toastMessage = '❌ Error: Updating Travel Details!';
        // this.showToast('errorToast'); // ❌ Error toast
      }
    });
    this.getRecentCusVisit(VisitedByECode);



  }
  getRecentCusVisit(VisitedByECode: any) {
    this.api.getRecentCustomerVisit(VisitedByECode).subscribe({
      next: (res) => {
        //  console.log('Travel Details Updated Successfully:', res);
        this.CustomerRecentVisitData = res.ResponseList;
        this.CustomerRecentVisitDataLength = res.ResponseList.length;
        // console.log('this.CustomerRecentVisitData', this.CustomerRecentVisitData);



      },
      error: (err) => {
        //  console.error('Error inserting customer:', err);
        this.CustomerRecentVisitData = [];
        this.CustomerRecentVisitDataLength = 0;
        this.checkInTime = '';
        this.LocationnName = '';
        // alert('Failed to Update customer, Fill all values');
        // this.toastMessage = '❌ Error: Updating Travel Details!';
        // this.showToast('errorToast'); // ❌ Error toast
      }
    });

  }




  getLookupList() {

    this.api.getAccountLookup().subscribe({
      next: (res) => {
        console.log('getAccountLookup from API:', res);
        this.getAccountLookupList = res.ResponseList;
      }
    });

  }
  getLocationDetails() {

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          // Call reverse geocoding API
          this.http.get<any>(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
          ).subscribe(res => {
            console.log(res);
            const city = res.address.city || res.address.suburb || '';
            const state = res.address.state || '';
            const country = res.address.country || '';
            this.locationData = res;
            // console.log('City:', city, 'State:', state, 'Country:', country);
            // console.log('Latitude:', res.lat);
            // console.log('Longitude:', res.lon);
            // console.log('Address:', res.display_name);
            this.Latitude_output = res.lat;
            this.Longitude_output = res.lon;
            this.LocalName_output = res.name;
            this.Address_output = res.display_name;



          });
        },
        (error) => {
          console.error('Geolocation error:', error);
          this.toastMessage = '❌ Error: Could not fetch location!';
          this.loading = false; // stop loader ✅
          this.showToast('errorToast'); // ❌ Error toast
        }
      );




    } else {
      console.error('Geolocation is not supported by this browser.');
      this.toastMessage = '❌ Error: Geolocation not supported!';
      this.showToast('errorToast');
    }
    return true;

  }



}
