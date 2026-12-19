import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

interface AdminSectionPage {
  title: string;
  description: string;
}

@Component({
  selector: 'app-admin-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-section.component.html',
  styleUrls: ['./admin-section.component.css']
})
export class AdminSectionComponent {
  readonly page: AdminSectionPage;

  constructor(route: ActivatedRoute) {
    this.page = route.snapshot.data as AdminSectionPage;
  }
}
