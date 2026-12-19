
import { Injectable } from '@angular/core';

import {
  CanActivate,
  CanActivateChild
} from '@angular/router';

import { HttpClient } from '@angular/common/http';

import { Observable, of } from 'rxjs';

import {
  map,
  catchError
} from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate, CanActivateChild {

  private apiUrl = 'https://backendapi.careergroups.in/api/auth/verify';

  constructor(
    private http: HttpClient
  ) {}

  canActivate(): Observable<boolean> {
    return this.checkLogin();
  }

  canActivateChild(): Observable<boolean> {
    return this.checkLogin();
  }

  private checkLogin(): Observable<boolean> {

    return this.http.post<any>(
      this.apiUrl,
      {},
      {
        withCredentials: true
      }
    ).pipe(

      map((response: any) => {

        if (response?.success === true) {
          return true;
        }

        window.location.href =
          'https://careergroups.in/login/stu-login';

        return false;

      }),

      catchError(() => {

        window.location.href =
          'https://careergroups.in/login/stu-login';

        return of(false);

      })

    );

  }
}
