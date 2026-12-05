
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ApiService } from 'src/app/services/api-services';

@Component({
  selector: 'app-student-details',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './student-details.component.html',
  styleUrls: ['./student-details.component.css']
})
export class StudentDetailsComponent implements OnInit {

  studentForm: FormGroup;

  loading = false;
  tableLoading = false;
  selectedPhoto: string = '';

  // Student list
  students: any[] = [];

  // Search and filters
  searchText = '';
  selectedCourse = '';
  selectedStatus = '';

  // Pagination
  currentPage = 1;
  pageSize = 5;
  pageSizeOptions = [5, 10, 25, 50];

  constructor(
    private fb: FormBuilder,
    private api: ApiService
  ) {

    this.studentForm = this.fb.group({

      studentName: ['', Validators.required],
      fatherName: ['', Validators.required],
      motherName: [''],

      email: ['', [
        Validators.required,
        Validators.email
      ]],

      mobile: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{10}$/)
      ]],

      alternateMobile: [''],
      gender: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      address: ['', Validators.required],
      city: [''],
      state: [''],
      pincode: [''],
      qualification: [''],

      course: ['', Validators.required],
      duration: ['', Validators.required],

      admissionDate: [
        new Date().toISOString().substring(0, 10),
        Validators.required
      ],

      joiningDate: [''],
      endDate: [''],

      trainingCenter: [
        'Career Groups Of Computer Education'
      ],

      photo: [''],
      status: ['Active']

    });

  }

  // LOAD DATA WHEN COMPONENT OPENS
  ngOnInit(): void {
    this.getStudents();
  }

  // PHOTO UPLOAD
  onPhotoSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || !input.files[0]) {
      return;
    }

    const file = input.files[0];

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      input.value = '';
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      alert('Image size should be less than 1.5 MB');
      input.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {

      this.selectedPhoto = reader.result as string;

      this.studentForm.patchValue({
        photo: this.selectedPhoto
      });

    };

    reader.readAsDataURL(file);

  }

  // ADD STUDENT API
  onSubmit(): void {

    if (this.studentForm.invalid) {

      this.studentForm.markAllAsTouched();

      alert('Please fill all required fields');

      return;
    }

    this.loading = true;

    this.api.post('/addStudent', this.studentForm.value).subscribe({

      next: (response: any) => {

        const registrationNo =
          response?.data?.registrationNo || '';

        alert(
          `Admission successful!\nRegistration No: ${registrationNo}`
        );

        this.resetForm();

        // Refresh table
        this.getStudents();

        this.loading = false;

      },

      error: (error) => {

        console.error('Admission Error:', error);

        alert(
          error.error?.message || 'Something went wrong'
        );

        this.loading = false;

      }

    });

  }

  // GET ALL STUDENTS API
  getStudents(): void {

    this.tableLoading = true;

    this.api.get('/student/getStudents').subscribe({

      next: (response: any) => {

        // Supports common API response formats
        const records =
          Array.isArray(response) ? response :
          Array.isArray(response?.data) ? response.data :
          Array.isArray(response?.students) ? response.students :
          [];
        this.students = records;
        this.currentPage = 1;
        this.tableLoading = false;

      },

      error: (error) => {

        console.error('Get Students Error:', error);

        this.students = [];

        this.tableLoading = false;

        alert(
          error.error?.message || 'Unable to load students'
        );

      }

    });

  }

  // SEARCH STUDENTS
  onSearch(event: Event): void {

    this.searchText =
      (event.target as HTMLInputElement).value
        .trim()
        .toLowerCase();

    this.currentPage = 1;

  }

  // COURSE FILTER
  onCourseChange(event: Event): void {

    this.selectedCourse =
      (event.target as HTMLSelectElement).value;

    this.currentPage = 1;

  }

  // STATUS FILTER
  onStatusChange(event: Event): void {

    this.selectedStatus =
      (event.target as HTMLSelectElement).value;

    this.currentPage = 1;

  }

  // FILTERED STUDENT LIST
  get filteredStudents(): any[] {

    return this.students.filter((student: any) => {

      const search = this.searchText;

      const matchesSearch =
        !search ||
        (student.registrationNo || '').toLowerCase().includes(search) ||
        (student.studentName || '').toLowerCase().includes(search) ||
        (student.fatherName || '').toLowerCase().includes(search) ||
        (student.mobile || '').toString().toLowerCase().includes(search) ||
        (student.email || '').toLowerCase().includes(search);

      const matchesCourse =
        !this.selectedCourse ||
        student.course === this.selectedCourse;

      const matchesStatus =
        !this.selectedStatus ||
        student.status === this.selectedStatus;

      return matchesSearch && matchesCourse && matchesStatus;

    });

  }

  // PAGINATED STUDENT LIST
  get paginatedStudents(): any[] {

    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredStudents.slice(
      startIndex,
      startIndex + this.pageSize
    );

  }

  // TOTAL PAGES
  get totalPages(): number {

    return Math.ceil(
      this.filteredStudents.length / this.pageSize
    );

  }

  // PAGE NUMBERS
  get pages(): number[] {

    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );

  }

  // CHANGE PAGE SIZE
  onPageSizeChange(event: Event): void {

    this.pageSize = Number(
      (event.target as HTMLSelectElement).value
    );

    this.currentPage = 1;

  }

  // GO TO PAGE
  goToPage(page: number): void {

    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;

  }

  // FIRST RECORD NUMBER
  get startRecord(): number {

    if (this.filteredStudents.length === 0) {
      return 0;
    }

    return (this.currentPage - 1) * this.pageSize + 1;

  }

  // LAST RECORD NUMBER
  get endRecord(): number {

    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredStudents.length
    );

  }

  // RESET FILTERS
  resetFilters(): void {

    this.searchText = '';
    this.selectedCourse = '';
    this.selectedStatus = '';
    this.currentPage = 1;

  }

  // DELETE STUDENT API
  deleteStudent(id: string): void {

    if (!id) {
      alert('Student ID not found');
      return;
    }

    if (!confirm('Are you sure you want to delete this student?')) {
      return;
    }

    this.api.delete(`/deleteStudent/${id}`).subscribe({

      next: (response: any) => {

        alert(
          response?.message || 'Student deleted successfully'
        );

        this.getStudents();

      },

      error: (error) => {

        console.error('Delete Student Error:', error);

        alert(
          error.error?.message || 'Unable to delete student'
        );

      }

    });

  }

  // RESET ADMISSION FORM
  resetForm(): void {

    this.studentForm.reset({

      trainingCenter: 'Career Groups Of Computer Education',

      admissionDate: new Date().toISOString().substring(0, 10),

      status: 'Active',

      photo: ''

    });

    this.selectedPhoto = '';

  }

}
