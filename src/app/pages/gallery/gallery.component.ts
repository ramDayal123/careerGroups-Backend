import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from 'src/app/services/api-services';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Gallery {
  _id?: string;
  title: string;
  description: string;
  image: string;
  category: string;
  eventDate?: string | null;
  isFeatured: boolean;
  status: string;
  createdAt?: string;
}

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule,  FormsModule,],
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.css']
})
export class GalleryComponent {

  galleries: Gallery[] = [];

  categories: string[] = [
    'Events',
    'Students',
    'Classroom',
    'Certificates'
  ];

  searchText = '';
  selectedCategory = 'All';
  selectedStatus = 'All';

  isEditMode = false;
  loading = false;
  submitting = false;

  selectedImage: File | null = null;
  imagePreview = '';

  message = '';
  messageType = '';

  private messageTimer: ReturnType<typeof setTimeout> | undefined;

  galleryForm: Gallery = this.getEmptyForm();

  constructor(private http: HttpClient , private api: ApiService) {}

  ngOnInit(): void {
    this.getGallery();
  }

  // =====================================
  // EMPTY FORM
  // =====================================

  getEmptyForm(): Gallery {
    return {
      title: '',
      description: '',
      image: '',
      category: 'Events',
      eventDate: null,
      isFeatured: false,
      status: 'Active'
    };
  }

  // =====================================
  // STATISTICS
  // =====================================

  get totalEvents(): number {
    return this.galleries.filter(
      item => item.category === 'Events'
    ).length;
  }

  get totalStudents(): number {
    return this.galleries.filter(
      item => item.category === 'Students'
    ).length;
  }

  get totalCertificates(): number {
    return this.galleries.filter(
      item => item.category === 'Certificates'
    ).length;
  }

  get totalClassroom(): number {
    return this.galleries.filter(
      item => item.category === 'Classroom'
    ).length;
  }

  // =====================================
  // GET GALLERY
  // GET /api/gallery/getGallery
  // =====================================

  getGallery(): void {

    this.loading = true;

    this.api.get('/gallery/getGallery').subscribe({
      next: (response) => {

        this.galleries = response.data || [];

        this.loading = false;
      },

      error: (error) => {

        console.error('Gallery API Error:', error);

        this.loading = false;

        this.showMessage(
          error.error?.message || 'Unable to load gallery images.',
          'danger'
        );
      }
    });
  }

  // =====================================
  // IMAGE UPLOAD AND PREVIEW
  // =====================================

  onImageSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const file = input.files[0];

    if (!file.type.startsWith('image/')) {

      this.showMessage(
        'Please select a valid image.',
        'danger'
      );

      input.value = '';
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {

      this.showMessage(
        'Image size must be less than 1.5 MB.',
        'danger'
      );

      input.value = '';
      return;
    }

    this.selectedImage = file;

    const reader = new FileReader();

    reader.onload = () => {

      const result = reader.result;

      if (typeof result === 'string') {

        this.imagePreview = result;
        this.galleryForm.image = result;

      }
    };

    reader.onerror = () => {

      this.showMessage(
        'Unable to read image.',
        'danger'
      );

    };

    reader.readAsDataURL(file);
  }

  // =====================================
  // ADD / UPDATE GALLERY
  // =====================================

  saveGallery(): void {

    if (this.submitting) {
      return;
    }

    if (
      !this.galleryForm.title.trim() ||
      !this.galleryForm.category ||
      !this.galleryForm.image
    ) {

      this.showMessage(
        'Please fill all required fields and select an image.',
        'danger'
      );

      return;
    }

    this.submitting = true;

    const payload = {
      ...this.galleryForm,
      title: this.galleryForm.title.trim()
    };

    if (this.isEditMode) {

      const id = this.galleryForm._id;

      if (!id) {
        this.submitting = false;
        return;
      }

      this.api.put(
        `/gallery/updateGallery/${id}`,
        payload
      ).subscribe({

        next: (response) => {

          this.submitting = false;

          this.showMessage(
            response.message || 'Gallery updated successfully.',
            'success'
          );

          this.resetForm();
          this.getGallery();

        },

        error: (error) => {

          this.submitting = false;

          console.error(error);

          this.showMessage(
            error.error?.message || 'Gallery update failed.',
            'danger'
          );

        }

      });

    } else {

      this.api.post('/gallery/addGallery', payload
      ).subscribe({

        next: (response) => {

          this.submitting = false;

          this.showMessage(
            response.message || 'Gallery image added successfully.',
            'success'
          );

          this.resetForm();
          this.getGallery();

        },

        error: (error) => {

          this.submitting = false;

          console.error(error);

          this.showMessage(
            error.error?.message || 'Gallery creation failed.',
            'danger'
          );

        }

      });

    }
  }

  // =====================================
  // EDIT GALLERY
  // =====================================

  editGallery(item: Gallery): void {

    this.isEditMode = true;

    this.galleryForm = {
      ...item,
      eventDate: item.eventDate
        ? item.eventDate.substring(0, 10)
        : null
    };

    this.imagePreview = item.image;
    this.selectedImage = null;

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // =====================================
  // DELETE GALLERY
  // =====================================

  deleteGallery(id?: string): void {

    if (!id) {
      return;
    }

    const confirmDelete = confirm(
      'Are you sure you want to delete this gallery image?'
    );

    if (!confirmDelete) {
      return;
    }

    this.api.delete(
      `/gallery/deleteGallery/${id}`
    ).subscribe({

      next: (response) => {

        this.showMessage(
          response.message || 'Gallery deleted successfully.',
          'success'
        );

        if (this.galleryForm._id === id) {
          this.resetForm();
        }

        this.getGallery();

      },

      error: (error) => {

        console.error(error);

        this.showMessage(
          error.error?.message || 'Unable to delete gallery image.',
          'danger'
        );

      }

    });
  }

  // =====================================
  // FILTER GALLERY
  // =====================================

  get filteredGalleries(): Gallery[] {

    return this.galleries.filter(item => {

      const search = this.searchText
        .trim()
        .toLowerCase();

      const title = (item.title || '').toLowerCase();

      const description = (
        item.description || ''
      ).toLowerCase();

      const matchesSearch =
        title.includes(search) ||
        description.includes(search);

      const matchesCategory =
        this.selectedCategory === 'All' ||
        item.category === this.selectedCategory;

      const matchesStatus =
        this.selectedStatus === 'All' ||
        item.status === this.selectedStatus;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );

    });
  }

  // =====================================
  // RESET FORM
  // =====================================

  resetForm(): void {

    this.galleryForm = this.getEmptyForm();

    this.imagePreview = '';

    this.selectedImage = null;

    this.isEditMode = false;

    this.submitting = false;

  }

  // =====================================
  // SUCCESS / ERROR MESSAGE
  // =====================================

  showMessage(
    message: string,
    type: string
  ): void {

    this.message = message;
    this.messageType = type;

    if (this.messageTimer) {
      clearTimeout(this.messageTimer);
    }

    this.messageTimer = setTimeout(() => {
      this.message = '';
    }, 4000);

  }

  // =====================================
  // TRACK BY
  // =====================================

  trackById(
    index: number,
    item: Gallery
  ): string | number {

    return item._id || index;

  }

}