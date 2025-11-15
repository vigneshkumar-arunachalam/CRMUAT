import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Modal } from 'bootstrap';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, FormControl, Validators, FormsModule } from '@angular/forms';
import { Server } from '../../app/services/server';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-csrreport',
  imports: [RouterModule, CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './csrreport.html',
  styleUrl: './csrreport.css'
})
export class Csrreport {
  myForm: FormGroup;
  locationData: any;
  constructor(private fb: FormBuilder, private api: Server,private http: HttpClient) {



    this.myForm = this.fb.group({
      name: [''],
      email: [''],
      latitude: [''],
      longitude: [''],
      city: [''],
      state: [''],
      country: ['']
      // RFQStatus: [''],

    });

  }
  getLocation1() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          // set values to form controls
          this.myForm.patchValue({
            latitude: lat,
            longitude: lng
          });

          console.log('Latitude:', lat, 'Longitude:', lng);
        },
        (error) => {
          console.error('Error getting location', error);
        }
      );
    } else {
      alert('Geolocation is not supported by this browser.');
    }
  }
  getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        // Call reverse geocoding API
        this.http.get<any>(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
          .subscribe((data) => {
            const city = data.address.city || data.address.town || data.address.village;
            const state = data.address.state;
            const country = data.address.country;
            this.locationData=data;

            console.log('City:', city, 'State:', state, 'Country:', country);
                    console.log('Latitude:', data.lat);
                     console.log('Longitude:', data.lon);
               console.log('Address:', data.display_name);

            // this.myForm.patchValue({
            //   latitude: lat,
            //   longitude: lng,
            //   city: city,
            //   state: state,
            //   country: country
            // });
          });
      },
      (error) => {
        console.error('Error getting location', error);
      }
    );
  } else {
    alert('Geolocation is not supported by this browser.');
  }
}


  onSubmit() {
    console.log(this.myForm.value);
    // { name: '...', email: '...', latitude: '12.9716', longitude: '77.5946' }


  }


}

