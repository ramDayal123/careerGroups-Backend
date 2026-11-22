import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from 'src/app/services/api-services';

interface Course {
  _id?: number | string;
  id?: number | string;
  code: string;
  title: string;
  fullName: string;
  category: string;
  badge: string;
  duration: string;
  level: string;
  description: string;
  icon: string;
  color: string;
  syllabus: string[];
  price: number;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

type ModalMode = 'create' | 'edit' | 'view' | null;

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.css']
})
export class CoursesComponent implements OnInit {
  private readonly coursesEndpoint = '/courses';

  courses: Course[] = [];
  filteredCourses: Course[] = [];

  loading = false;
  saving = false;

  errorMessage = '';
  successMessage = '';

  searchText = '';
  categoryFilter = 'All';
  statusFilter = 'All';

  currentPage = 1;
  pageSize = 6;

  modalMode: ModalMode = null;
  selectedCourseId: number | string | null = null;

  showDeleteModal = false;
  deletingCourse: Course | null = null;

  categories = [
    'All',
    'Diploma',
    'Certificate',
    'Professional',
    'Short Term'
  ];

  icons = [
    'bi-award',
    'bi-laptop',
    'bi-book',
    'bi-code-slash',
    'bi-palette',
    'bi-calculator',
    'bi-graph-up',
    'bi-globe'
  ];

  courseForm: Course = this.getEmptyCourse();

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadCourses();
  }

  // =====================================
  // DEFAULT COURSE FORM
  // =====================================

  getEmptyCourse(): Course {
    return {
      code: '',
      title: '',
      fullName: '',
      category: 'Diploma',
      badge: 'DIPLOMA',
      duration: '',
      level: 'Beginner',
      description: '',
      icon: 'bi-laptop',
      color: 'blue',
      syllabus: [],
      price: 0,
      status: 'Active'
    };
  }

  // =====================================
  // GET ALL COURSES
  // =====================================

  loadCourses(): void {
    this.loading = true;
    this.errorMessage = '';

    this.api.get(this.coursesEndpoint).subscribe({
      next: (response: unknown) => {
        const courses = Array.isArray(response)
          ? response
          : this.isRecord(response) && Array.isArray(response['data'])
            ? response['data']
            : null;

        if (!courses) {
          this.courses = [];
          this.filteredCourses = [];
          this.errorMessage = 'Unexpected courses response format.';
          this.loading = false;
          return;
        }

        this.courses = courses;
        this.applyFilters();
        this.loading = false;
      },
      error: (error) => {
        console.error('Course API error:', error);
        this.errorMessage =
          'Unable to load courses. Please check your API server.';
        this.loading = false;
      }
    });
  }

  // =====================================
  // STATISTICS
  // =====================================

  get totalCourses(): number {
    return this.courses.length;
  }

  get activeCourses(): number {
    return this.courses.filter(c => c.status === 'Active').length;
  }

  get inactiveCourses(): number {
    return this.courses.filter(c => c.status === 'Inactive').length;
  }

  get diplomaCourses(): number {
    return this.courses.filter(c => c.category === 'Diploma').length;
  }

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  applyFilters(): void {
    const search = this.searchText.toLowerCase().trim();

    this.filteredCourses = this.courses.filter(course => {

      const matchesSearch =
        !search ||
        course.code?.toLowerCase().includes(search) ||
        course.title?.toLowerCase().includes(search) ||
        course.fullName?.toLowerCase().includes(search) ||
        course.description?.toLowerCase().includes(search);

      const matchesCategory =
        this.categoryFilter === 'All' ||
        course.category === this.categoryFilter;

      const matchesStatus =
        this.statusFilter === 'All' ||
        course.status === this.statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });

    this.currentPage = 1;
  }

  clearFilters(): void {
    this.searchText = '';
    this.categoryFilter = 'All';
    this.statusFilter = 'All';
    this.applyFilters();
  }

  // =====================================
  // PAGINATION
  // =====================================

  get totalPages(): number {
    return Math.ceil(this.filteredCourses.length / this.pageSize) || 1;
  }

  get paginatedCourses(): Course[] {
    const start = (this.currentPage - 1) * this.pageSize;

    return this.filteredCourses.slice(
      start,
      start + this.pageSize
    );
  }

  get startRecord(): number {
    return this.filteredCourses.length
      ? (this.currentPage - 1) * this.pageSize + 1
      : 0;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredCourses.length
    );
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  // =====================================
  // OPEN CREATE MODAL
  // =====================================

  openCreateModal(): void {
    this.courseForm = this.getEmptyCourse();
    this.selectedCourseId = null;
    this.modalMode = 'create';
    this.clearMessages();
  }

  // =====================================
  // OPEN EDIT MODAL
  // =====================================

  openEditModal(course: Course): void {
    this.courseForm = {
      ...course,
      syllabus: [...(course.syllabus || [])]
    };

    this.selectedCourseId = this.getCourseId(course);
    this.modalMode = 'edit';
    this.clearMessages();
  }

  // =====================================
  // VIEW COURSE
  // =====================================

  openViewModal(course: Course): void {
    this.courseForm = {
      ...course,
      syllabus: [...(course.syllabus || [])]
    };

    this.selectedCourseId = this.getCourseId(course);
    this.modalMode = 'view';
    this.clearMessages();
  }

  closeModal(): void {
    this.modalMode = null;
    this.selectedCourseId = null;
  }

  // =====================================
  // SYLLABUS MANAGEMENT
  // =====================================

  addSyllabus(): void {
    this.courseForm.syllabus.push('');
  }

  removeSyllabus(index: number): void {
    this.courseForm.syllabus.splice(index, 1);
  }

  // =====================================
  // SAVE COURSE
  // =====================================

  saveCourse(): void {

    if (
      this.saving ||
      (this.modalMode !== 'create' && this.modalMode !== 'edit')
    ) return;

    if (
      !this.courseForm.code.trim() ||
      !this.courseForm.title.trim() ||
      !this.courseForm.fullName.trim() ||
      !this.courseForm.duration.trim() ||
      !this.courseForm.description.trim()
    ) {
      this.errorMessage = 'Please fill all required fields.';
      return;
    }

    if (!Number.isFinite(this.courseForm.price) || this.courseForm.price < 0) {
      this.errorMessage = 'Enter a valid course price.';
      return;
    }

    const duplicate = this.courses.some(course =>
      course.code.toLowerCase() ===
        this.courseForm.code.trim().toLowerCase() &&
      String(this.getCourseId(course) ?? '') !==
        String(this.selectedCourseId ?? '')
    );

    if (duplicate) {
      this.errorMessage = 'This course code already exists.';
      return;
    }

    const payload: Course = {
      ...this.courseForm,
      code: this.courseForm.code.trim().toUpperCase(),
      title: this.courseForm.title.trim(),
      fullName: this.courseForm.fullName.trim(),
      description: this.courseForm.description.trim(),
      price: Number(this.courseForm.price),
      syllabus: this.courseForm.syllabus
        .map(item => item.trim())
        .filter(item => item.length > 0),
      updatedAt: new Date().toISOString()
    };

    this.saving = true;
    this.clearMessages();

    if (this.modalMode === 'create') {

      payload.createdAt = new Date().toISOString();

      this.api.post(this.coursesEndpoint, payload).subscribe({
        next: () => {
          this.saving = false;
          this.closeModal();
          this.successMessage = 'Course created successfully!';
          this.loadCourses();
        },
        error: (error) => {
          console.error(error);
          this.saving = false;
          this.errorMessage = 'Failed to create course.';
        }
      });

    } else if (this.modalMode === 'edit') {
      if (this.selectedCourseId === null) {
        this.saving = false;
        this.errorMessage = 'Course ID is missing. Unable to update course.';
        return;
      }

      this.api.put(
        this.courseEndpointFor(this.selectedCourseId),
        payload
      ).subscribe({
        next: () => {
          this.saving = false;
          this.closeModal();
          this.successMessage = 'Course updated successfully!';
          this.loadCourses();
        },
        error: (error) => {
          console.error(error);
          this.saving = false;
          this.errorMessage = error?.message || 'Failed to update course.';
        }
      });
    }
  }

  // =====================================
  // DELETE COURSE
  // =====================================

  confirmDelete(course: Course): void {
    this.deletingCourse = course;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.deletingCourse = null;
  }

  deleteCourse(): void {

    if (!this.deletingCourse) return;

    const id = this.getCourseId(this.deletingCourse);
    if (id === null) {
      this.errorMessage = 'Course ID is missing. Unable to delete course.';
      return;
    }

    this.api.delete(this.courseEndpointFor(id)).subscribe({
      next: () => {
        this.showDeleteModal = false;
        this.deletingCourse = null;

        this.successMessage = 'Course deleted successfully!';
        this.loadCourses();
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = error?.message || 'Unable to delete course.';
        this.showDeleteModal = false;
      }
    });
  }

  // =====================================
  // STATUS
  // =====================================

  toggleStatus(course: Course): void {

    const id = this.getCourseId(course);
    if (id === null) {
      this.errorMessage = 'Course ID is missing. Unable to update status.';
      return;
    }

    const updated: Course = {
      ...course,
      status: course.status === 'Active' ? 'Inactive' : 'Active',
      updatedAt: new Date().toISOString()
    };

    this.api.put(this.courseEndpointFor(id), updated).subscribe({
      next: () => {
        this.successMessage = 'Course status updated!';
        this.loadCourses();
      },
      error: (error) => {
        console.error(error);
        this.errorMessage = error?.message || 'Unable to update course status.';
      }
    });
  }

  // =====================================
  // HELPERS
  // =====================================

  getColorClass(color: string): string {
    return color || 'blue';
  }

  clearMessages(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  private getCourseId(course: Course): number | string | null {
    return course._id ?? course.id ?? null;
  }

  private courseEndpointFor(id: number | string): string {
    return `${this.coursesEndpoint}/${encodeURIComponent(String(id))}`;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}