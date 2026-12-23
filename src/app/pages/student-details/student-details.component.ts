
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ApiService } from 'src/app/services/api-services';
import locationData from '../../../assets/india-states-districts.json';

interface DistrictOption {
  id: string;
  name: string;
}

interface StateOption {
  id: string;
  name: string;
  districts: DistrictOption[];
}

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
  successMessage = '';

  selectedPhoto = '';

  students: any[] = [];

  readonly stateOptions: StateOption[] = locationData as StateOption[];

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

    // this.studentForm = this.fb.group({

    //   registrationNo: [''],
    //   studentName: ['', ],
    //   fatherName: ['', ],
    //   motherName: [''],

    //   email: ['', [
    //     ,
    //     Validators.email
    //   ]],

    //   mobile: ['', [
    //     ,
    //     Validators.pattern(/^[0-9]{10}$/)
    //   ]],

    //   gender: ['', ],
    //   dateOfBirth: ['', ],
    //   address: ['', ],
    //   city: ['', [
    //     ,
    //     Validators.pattern(/^[A-Za-zÀ-ÖØ-öø-ÿ.' -]{2,50}$/)
    //   ]],
    //   state: ['', ],
    //   stateId: ['', ],
    //   district: ['', ],
    //   districtId: ['', ],
    //   pincode: ['', [ , Validators.pattern(/^[1-9][0-9]{5}$/)]],
    //   qualification: [''],
    //   course: ['', ],
    //   duration: ['', ],

    //   admissionDate: [
    //     new Date().toISOString().substring(0, 10),
       
    //   ],

    //   joiningDate: [''],
    //   endDate: [''],

    //   trainingCenter: [
    //     'Career Groups Of Computer Education'
    //   ],

    //   photo: [''],
    //   status: ['Active']

    // });


    this.studentForm = this.fb.group({

      registrationNo: [''],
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

      gender: ['', Validators.required],
      dateOfBirth: ['', Validators.required],
      address: ['', Validators.required],
      city: ['', [
        Validators.required,
        Validators.pattern(/^[A-Za-zÀ-ÖØ-öø-ÿ.' -]{2,50}$/)
      ]],
      state: ['', Validators.required],
      stateId: ['', Validators.required],
      district: ['', Validators.required],
      districtId: ['', Validators.required],
      pincode: ['', [
        Validators.required,
        Validators.pattern(/^[1-9][0-9]{5}$/)
      ]],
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

  get states(): StateOption[] {
    return this.stateOptions;
  }

  get districts(): DistrictOption[] {
    const stateId = this.studentForm.get('stateId')?.value;
    const state = this.stateOptions.find(item => item.id === stateId);
    const districts = state?.districts || [];
    const selectedDistrictId = this.studentForm.get('districtId')?.value;
    const selectedDistrictName = this.studentForm.get('district')?.value;

    // Keep an older value visible when editing a record whose district is
    // not yet present in the local data file.
    if (
      selectedDistrictName &&
      !districts.some(item =>
        item.id === selectedDistrictId ||
        item.name.toLowerCase() === String(selectedDistrictName).toLowerCase()
      )
    ) {
      return [
        {
          id: selectedDistrictId || `legacy-${selectedDistrictName}`,
          name: selectedDistrictName
        },
        ...districts
      ];
    }

    return districts;
  }

  onStateChange(): void {
    const stateId = this.studentForm.get('stateId')?.value;
    const state = this.stateOptions.find(item => item.id === stateId);

    this.studentForm.patchValue({
      state: state?.name || '',
      district: '',
      districtId: ''
    });

    this.studentForm.get('district')?.markAsUntouched();
    this.studentForm.get('districtId')?.markAsUntouched();
  }

  onDistrictChange(): void {
    const stateId = this.studentForm.get('stateId')?.value;
    const districtId = this.studentForm.get('districtId')?.value;
    const state = this.stateOptions.find(item => item.id === stateId);
    const district = state?.districts.find(item => item.id === districtId);

    this.studentForm.patchValue({
      district: district?.name || ''
    });
  }

  isFieldInvalid(controlName: string): boolean {
    const control = this.studentForm.get(controlName);
    return !!control && control.invalid && (control.touched || control.dirty);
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

    this.successMessage = '';

    if (!this.isEditMode && !this.studentForm.get('registrationNo')?.value) {
      this.setNextRegistrationNumber();
    }

    this.loading = true;

    const studentData = this.getStudentPayload();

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
            studentData['registrationNo'] ||
            '';

          this.successMessage =
            `Student registered successfully. Registration No.: ${registrationNo}`;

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

  private getStudentPayload(): Record<string, unknown> {
    const formValue = this.studentForm.getRawValue();
    const state = this.findLocationOption(
      this.stateOptions,
      String(formValue.stateId || ''),
      String(formValue.state || '')
    );
    const district = state
      ? this.findLocationOption(
        state.districts,
        String(formValue.districtId || ''),
        String(formValue.district || '')
      )
      : undefined;

    return {
      ...formValue,
      // Keep the existing name fields for API compatibility and send the
      // normalized IDs so state/district records can be joined reliably.
      state: state?.name || formValue.state || '',
      stateId: state?.id || formValue.stateId || '',
      stateName: state?.name || formValue.state || '',
      district: district?.name || formValue.district || '',
      districtId: district?.id || formValue.districtId || '',
      districtName: district?.name || formValue.district || ''
    };
  }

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

        // Keep the next number in sync with the latest student list.
        // Do not replace a number while the user is filling the form.
        if (!this.isEditMode && this.studentForm.pristine) {
          this.setNextRegistrationNumber();
        }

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

  private getLocationProperty(
    value: unknown,
    property: 'id' | 'name'
  ): string {
    if (!value || typeof value !== 'object') {
      return '';
    }

    const record = value as Record<string, unknown>;
    const propertyValue = property === 'id'
      ? record['id'] || record['_id'] || record['value']
      : record['name'] || record['label'] || record['title'];
    return propertyValue === null || propertyValue === undefined
      ? ''
      : String(propertyValue);
  }

  private findLocationOption<T extends { id: string; name: string }>(
    options: T[],
    id: string,
    name: string
  ): T | undefined {
    const normalizedId = id.trim().toLowerCase();
    const normalizedName = name.trim().toLowerCase();

    return options.find(item =>
      (normalizedId && item.id.toLowerCase() === normalizedId) ||
      (normalizedName && item.name.toLowerCase() === normalizedName)
    );
  }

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

    const addressDetails =
      student.address && typeof student.address === 'object'
        ? student.address
        : {};

    const rawState =
      student.state ||
      student.stateName ||
      student.addressState ||
      student.addressStateName ||
      addressDetails.state ||
      addressDetails.stateName ||
      '';

    const rawDistrict =
      student.district ||
      student.districtName ||
      student.addressDistrict ||
      student.addressDistrictName ||
      addressDetails.district ||
      addressDetails.districtName ||
      '';

    const studentStateId = String(
      student.stateId ||
      student.state_id ||
      student.addressStateId ||
      student.addressState_id ||
      addressDetails.stateId ||
      addressDetails.state_id ||
      this.getLocationProperty(rawState, 'id') ||
      ''
    );

    const studentStateName =
      student.stateName ||
      student.state_name ||
      this.getLocationProperty(rawState, 'name') ||
      (typeof rawState === 'string' ? rawState : '');

    const studentDistrictId = String(
      student.districtId ||
      student.district_id ||
      student.addressDistrictId ||
      student.addressDistrict_id ||
      addressDetails.districtId ||
      addressDetails.district_id ||
      this.getLocationProperty(rawDistrict, 'id') ||
      ''
    );

    const studentDistrictName =
      student.districtName ||
      student.district_name ||
      this.getLocationProperty(rawDistrict, 'name') ||
      (typeof rawDistrict === 'string' ? rawDistrict : '');

    const selectedState = this.findLocationOption(
      this.stateOptions,
      studentStateId,
      studentStateName
    );

    const selectedDistrict = selectedState
      ? this.findLocationOption(
        selectedState.districts,
        studentDistrictId,
        studentDistrictName
      )
      : undefined;

    const studentCity =
      student.city ||
      student.addressCity ||
      addressDetails.city ||
      '';

    const studentPincode =
      student.pincode ||
      student.pinCode ||
      student.addressPincode ||
      addressDetails.pincode ||
      '';

    this.studentForm.patchValue({

      registrationNo: student.registrationNo || '',
      studentName: student.studentName || '',
      fatherName: student.fatherName || '',
      motherName: student.motherName || '',

      email: student.email || '',
      mobile: student.mobile || '',
      gender: student.gender || '',

      dateOfBirth: formatDate(student.dateOfBirth),

      address: typeof student.address === 'string'
        ? student.address
        : addressDetails.fullAddress || addressDetails.address || '',
      city: studentCity,
      state: selectedState?.name || studentStateName,
      stateId: selectedState?.id || studentStateId,
      district: selectedDistrict?.name || studentDistrictName,
      districtId: selectedDistrict?.id || studentDistrictId || (
        studentDistrictName ? `legacy-${studentDistrictName}` : ''
      ),
      pincode: studentPincode,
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

  private setNextRegistrationNumber(): void {
    this.studentForm.patchValue({
      registrationNo: this.generateRegistrationNumber()
    }, { emitEvent: false });
  }

  private generateRegistrationNumber(): string {
    const year = new Date().getFullYear();
    const prefix = `CGCE${year}`;
    const nextSequence = this.students.reduce((highest, student) => {
      const registrationNo = String(student?.registrationNo || '');
      const match = registrationNo.match(
        new RegExp(`^CGCE-(?:REG-)?${year}-(\\d+)$`, 'i')
      );

      return match
        ? Math.max(highest, Number(match[1]))
        : highest;
    }, 0) + 1;

    return `${prefix}${String(nextSequence).padStart(3, '0')}`;
  }

  resetForm(): void {

    this.studentForm.reset({

      registrationNo: this.generateRegistrationNumber(),
      studentName: '',
      fatherName: '',
      motherName: '',
      email: '',
      mobile: '',
      gender: '',
      dateOfBirth: '',
      address: '',
      city: '',
      state: '',
      stateId: '',
      district: '',
      districtId: '',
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
