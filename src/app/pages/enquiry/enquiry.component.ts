
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from 'src/app/services/api-services';

@Component({
  selector: 'app-enquiry',
  standalone: true,
  imports: [CommonModule , FormsModule],
  templateUrl: './enquiry.component.html',
  styleUrls: ['./enquiry.component.css']
})
export class EnquiryComponent {

 enquiries: any[] = [];
  filteredEnquiries: any[] = [];

  loading = false;
  deletingId: string | null = null;
  searchText = '';
  errorMessage = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.getEnquiries();
  }

  // GET ALL ENQUIRIES
  getEnquiries(): void {
    this.loading = true;
    this.errorMessage = '';

    this.api.get('/enquiry/getEnquiries').subscribe({
      next: (res: any) => {
        if (res.success) {
          this.enquiries = res.data || [];
          this.filterEnquiries();
        } else {
          this.enquiries = [];
          this.filteredEnquiries = [];
          this.errorMessage = 'Unable to load enquiries.';
        }

        this.loading = false;
      },
      error: (err: any) => {
        console.error('Get Enquiries Error:', err);
        this.errorMessage = 'Something went wrong while loading enquiries.';
        this.loading = false;
      }
    });
  }

  // SEARCH ENQUIRIES
  filterEnquiries(): void {
    const search = this.searchText.trim().toLowerCase();

    this.filteredEnquiries = this.enquiries.filter((item: any) => {
      return (
        (item.fullName || '').toLowerCase().includes(search) ||
        (item.mobileNumber || '').toString().includes(search) ||
        (item.enquiryType || '').toLowerCase().includes(search)
      );
    });
  }

  // DELETE ENQUIRY
  deleteEnquiry(id: string): void {
    if (!confirm('Are you sure you want to delete this enquiry?')) {
      return;
    }

    this.deletingId = id;

    this.api.delete(`/enquiry/deleteEnquiry/${id}`).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.enquiries = this.enquiries.filter(
            (item: any) => item._id !== id
          );

          this.filterEnquiries();
        } else {
          alert(res.message || 'Unable to delete enquiry.');
        }

        this.deletingId = null;
      },
      error: (err: any) => {
        console.error('Delete Enquiry Error:', err);
        alert('Failed to delete enquiry.');
        this.deletingId = null;
      }
    });
  }

  // REFRESH
  refreshEnquiries(): void {
    this.getEnquiries();
  }
}