
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from 'src/app/services/api-services';

@Component({
  selector: 'app-new-branch-application',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './new-branch-application.component.html',
  styleUrls: ['./new-branch-application.component.css']
})
export class NewBranchApplicationComponent implements OnInit {

  applicants: any[] = [];

  // SEARCH FILTER
  searchText: string = '';
  selectedGender: string = '';

  // PAGINATION
  currentPage: number = 1;
  pageSize: number = 10;

  constructor(private applicantService: ApiService) {}

  ngOnInit(): void {
    this.loadApplicants();
  }

  // GET API
  loadApplicants() {

    this.applicantService.get('/applicant/getApplicants').subscribe({

      next: (res: any) => {

        this.applicants = res.data || [];

        console.log('Applicants loaded:', this.applicants);

        // Prevent invalid page after data refresh
        if (this.currentPage > this.totalPages) {
          this.currentPage = Math.max(1, this.totalPages);
        }

      },

      error: (err) => {
        console.error('Error fetching applicants', err);
      }

    });

  }

  // SEARCH + GENDER FILTER
  get filteredApplicants() {

    const search = this.searchText.toLowerCase().trim();

    return this.applicants.filter((applicant: any) => {

      const matchesSearch =

        applicant.fullName?.toLowerCase().includes(search) ||

        applicant.fatherName?.toLowerCase().includes(search) ||

        applicant.email?.toLowerCase().includes(search) ||

        applicant.mobileNumber?.includes(search) ||

        applicant.instituteName?.toLowerCase().includes(search) ||

        applicant.state?.toLowerCase().includes(search) ||

        applicant.district?.toLowerCase().includes(search) ||

        applicant.townVillage?.toLowerCase().includes(search) ||

        applicant.pinCode?.includes(search);

      const matchesGender =
        !this.selectedGender ||
        applicant.gender === this.selectedGender;

      return matchesSearch && matchesGender;

    });

  }

  // TOTAL PAGES
  get totalPages(): number {

    return Math.ceil(
      this.filteredApplicants.length / this.pageSize
    );

  }

  // PAGINATION
  get paginatedApplicants() {

    const startIndex =
      (this.currentPage - 1) * this.pageSize;

    return this.filteredApplicants.slice(
      startIndex,
      startIndex + this.pageSize
    );

  }

  // PAGE NUMBERS
  get pageNumbers(): number[] {

    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );

  }

  // EDIT APPLICANT
  editApplicant(applicant: any) {

    console.log('Edit applicant:', applicant);

  }

  // DELETE APPLICANT
  deleteApplicant(id: string) {

    if (confirm('Are you sure you want to delete this applicant?')) {

      const url = `/applicant/deleteApplicant/${id}`;

      this.applicantService.delete(url).subscribe({

        next: () => {

          alert('Applicant deleted successfully');

          this.loadApplicants();

        },

        error: (err) => {

          console.error(err);

        }

      });

    }

  }

}
