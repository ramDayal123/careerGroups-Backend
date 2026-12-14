import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';



@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
@Input() sidebarCollapsed = false;  
  @Output() menuToggle = new EventEmitter<void>();
  profileDropdownOpen = false;

  constructor(private router: Router) {}

  pageTitle = 'Dashboard';
  today = new Date();
  notificationsOpen = false;


    toggleProfileDropdown(event: MouseEvent): void {
    event.stopPropagation();
    this.profileDropdownOpen = !this.profileDropdownOpen;
  }


  closeProfileDropdown(): void {
    this.profileDropdownOpen = false;
  }




  logout(): void {

    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminLoggedIn');

    window.location.href = 'https://careergroups.in';

  }


  onMenuClick(): void {
    this.menuToggle.emit();
  }

}
