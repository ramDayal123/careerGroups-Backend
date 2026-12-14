
import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  canActivate(): boolean {

    const token = localStorage.getItem('adminToken');

    if (token) {
      return true;
    }

    window.location.href =
      'https://careergroups.in/login/stu-login';

    return false;
  }
}
