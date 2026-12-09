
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

  selectedPhoto = '';

  students: any[] = [];

  // EDIT MODE
  isEditMode = false;
  editingStudentId: string | null = null;

  // SEARCH AND FILTERS
  searchText = '';
  selectedCourse = '';
  selectedStatus = '';

  // PAGINATION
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

  ngOnInit(): void {
    this.getStudents();
  }

  // ==================================
  // PHOTO UPLOAD
  // ==================================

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

  // ==================================
  // ADD / UPDATE STUDENT
  // ==================================

  onSubmit(): void {

    if (this.studentForm.invalid) {

      this.studentForm.markAllAsTouched();

      alert('Please fill all required fields');

      return;
    }

    if (this.loading) {
      return;
    }

    this.loading = true;

    const studentData = this.studentForm.getRawValue();

    // UPDATE STUDENT
    if (this.isEditMode && this.editingStudentId) {

      this.api.put(
        `/student/updateStudent/${this.editingStudentId}`,
        studentData
      ).subscribe({

        next: (response: any) => {

          alert(
            response?.message || 'Student updated successfully'
          );

          this.resetForm();
          this.getStudents();

          this.loading = false;

        },

        error: (error) => {

          console.error('Update Student Error:', error);

          alert(
            error.error?.message || 'Unable to update student'
          );

          this.loading = false;

        }

      });

    }

    // ADD NEW STUDENT
    else {

      this.api.post(
        '/student/addStudent',
        studentData
      ).subscribe({

        next: (response: any) => {

          const registrationNo =
            response?.data?.registrationNo ||
            response?.registrationNo ||
            '';

          alert(
            `Admission successful!\nRegistration No: ${registrationNo}`
          );

          this.resetForm();
          this.getStudents();

          this.loading = false;

        },

        error: (error) => {

          console.error('Add Student Error:', error);

          alert(
            error.error?.message || 'Unable to add student'
          );

          this.loading = false;

        }

      });

    }

  }

  // ==================================
  // GET ALL STUDENTS
  // ==================================

  getStudents(): void {

    this.tableLoading = true;

    this.api.get('/student/getStudents').subscribe({

      next: (response: any) => {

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

  // ==================================
  // EDIT STUDENT
  // ==================================

  editStudent(student: any): void {

    const id = student?._id || student?.id;

    if (!id) {
      alert('Student ID not found');
      return;
    }

    this.editingStudentId = id.toString();

    this.isEditMode = true;

    // Convert date values for HTML date inputs
    const formatDate = (value: any): string => {

      if (!value) {
        return '';
      }

      const date = new Date(value);

      if (isNaN(date.getTime())) {
        return '';
      }

      return date.toISOString().substring(0, 10);

    };

    this.studentForm.patchValue({

      studentName: student.studentName || '',
      fatherName: student.fatherName || '',
      motherName: student.motherName || '',

      email: student.email || '',
      mobile: student.mobile || '',
      alternateMobile: student.alternateMobile || '',

      gender: student.gender || '',

      dateOfBirth: formatDate(student.dateOfBirth),

      address: student.address || '',
      city: student.city || '',
      state: student.state || '',
      pincode: student.pincode || '',
      qualification: student.qualification || '',

      course: student.course || '',
      duration: student.duration || '',

      admissionDate: formatDate(student.admissionDate),
      joiningDate: formatDate(student.joiningDate),
      endDate: formatDate(student.endDate),

      trainingCenter:
        student.trainingCenter ||
        'Career Groups Of Computer Education',

      photo: student.photo || '',

      status: student.status || 'Active'

    });

    // Display existing photo
    this.selectedPhoto = student.photo || '';

    // Scroll to admission form
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  }

  // ==================================
  // DELETE STUDENT
  // ==================================

  // deleteStudent(id: string): void {

  //   console.log(id)
  //   if (!id) {
  //     alert('Student ID not found');
  //     return;
  //   }

  //   if (!confirm(
  //     'Are you sure you want to delete this student?'
  //   )) {
  //     return;
  //   }

  //   this.api.delete(`/student/deleteStudent/${id}`).subscribe({
      

  //     next: (response: any) => {

  //       alert(
  //         response?.message || 'Student deleted successfully'
  //       );

  //       // If deleted student was being edited
  //       if (this.editingStudentId === id) {
  //         this.resetForm();
  //       }

  //       this.getStudents();

  //     },

  //     error: (error) => {

  //       console.error('Delete Student Error:', error);

  //       alert(
  //         error.error?.message || 'Unable to delete student'
  //       );

  //     }

  //   });

  // }



deleteStudent(id: string): void {

  console.log('Student ID:', id);

  if (!id) {
    alert('Student ID not found');
    return;
  }

  if (!confirm('Are you sure you want to delete this student?')) {
    return;
  }

  const url = `/student/deleteStudent/${id}`;

  console.log('Delete API URL:', url);

  this.api.delete(url).subscribe({

    next: (response: any) => {

      console.log('Delete Response:', response);

      alert(response?.message || 'Student deleted successfully');

      if (this.editingStudentId === id) {
        this.resetForm();
      }

      this.getStudents();

    },

    error: (error) => {

      console.error('Delete API Error:', error);
      console.error('Status:', error.status);
      console.error('Error Body:', error.error);

      alert(
        error.error?.message ||
        `Delete failed. HTTP Status: ${error.status}`
      );

    }

  });

}



  

  // ==================================
  // SEARCH STUDENTS
  // ==================================

  onSearch(event: Event): void {

    this.searchText =
      (event.target as HTMLInputElement).value
        .trim()
        .toLowerCase();

    this.currentPage = 1;

  }

  // ==================================
  // COURSE FILTER
  // ==================================

  onCourseChange(event: Event): void {

    this.selectedCourse =
      (event.target as HTMLSelectElement).value;

    this.currentPage = 1;

  }

  // ==================================
  // STATUS FILTER
  // ==================================

  onStatusChange(event: Event): void {

    this.selectedStatus =
      (event.target as HTMLSelectElement).value;

    this.currentPage = 1;

  }

  // ==================================
  // FILTERED STUDENTS
  // ==================================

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

  // ==================================
  // PAGINATION
  // ==================================

  get paginatedStudents(): any[] {

    const startIndex =
      (this.currentPage - 1) * this.pageSize;

    return this.filteredStudents.slice(
      startIndex,
      startIndex + this.pageSize
    );

  }

  get totalPages(): number {

    return Math.ceil(
      this.filteredStudents.length / this.pageSize
    );

  }

  get pages(): number[] {

    return Array.from(
      { length: this.totalPages },
      (_, index) => index + 1
    );

  }

  onPageSizeChange(event: Event): void {

    this.pageSize = Number(
      (event.target as HTMLSelectElement).value
    );

    this.currentPage = 1;

  }

  goToPage(page: number): void {

    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;

  }

  get startRecord(): number {

    if (this.filteredStudents.length === 0) {
      return 0;
    }

    return (this.currentPage - 1) * this.pageSize + 1;

  }

  get endRecord(): number {

    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredStudents.length
    );

  }

  // ==================================
  // RESET FILTERS
  // ==================================

  resetFilters(): void {

    this.searchText = '';
    this.selectedCourse = '';
    this.selectedStatus = '';

    this.currentPage = 1;

  }

  // ==================================
  // RESET FORM / CANCEL EDIT
  // ==================================

  resetForm(): void {

    this.studentForm.reset({

      studentName: '',
      fatherName: '',
      motherName: '',

      email: '',
      mobile: '',
      alternateMobile: '',

      gender: '',
      dateOfBirth: '',

      address: '',
      city: '',
      state: '',
      pincode: '',
      qualification: '',

      course: '',
      duration: '',

      admissionDate:
        new Date().toISOString().substring(0, 10),

      joiningDate: '',
      endDate: '',

      trainingCenter:
        'Career Groups Of Computer Education',

      photo: '',
      status: 'Active'

    });

    this.selectedPhoto = '';

    this.isEditMode = false;

    this.editingStudentId = null;

  }

}
