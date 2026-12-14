
import { Injectable } from '@angular/core';
import {
  CanActivate,
  Router,
  UrlTree
} from '@angular/router';

import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  private apiUrl =
    'https://backendapi.careergroups.in/api/auth/verify';

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  canActivate():
    Observable<boolean | UrlTree> {

    return this.http.get<any>(
      this.apiUrl,
      { withCredentials: true }
    ).pipe(

      map(response => {

        if (response.success) {
          return true;
        }

        return this.router.parseUrl('/login');

      }),

      catchError(() => {

        window.location.href =
          'https://careergroups.in/login';

        return of(false);

      })

    );
  }
}
