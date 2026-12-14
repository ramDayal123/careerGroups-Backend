
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from 'src/app/services/api-services';

interface Testimonial {
  _id?: string;
  name: string;
  course: string;
  quote: string;
  image: string;
  rating: number;
  isVerified: boolean;
  isActive: boolean;
}

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './testimonials.component.html',
  styleUrls: ['./testimonials.component.css']
})
export class TestimonialsComponent implements OnInit {

  @ViewChild('imageInput') imageInput?: ElementRef<HTMLInputElement>;

  testimonials: Testimonial[] = [];

  testimonial: Testimonial = this.emptyForm();

  isEditing = false;
  editingId: string | null = null;

  loading = false;
  submitting = false;

  searchText = '';
  selectedStatus = 'all';

  message = '';
  messageType: 'success' | 'error' = 'success';

  readonly apiUrl = '/testimonials';

  get activeTestimonialsCount(): number {
    return this.testimonials.filter(item => item.isActive).length;
  }

  get verifiedTestimonialsCount(): number {
    return this.testimonials.filter(item => item.isVerified).length;
  }

  constructor(private api: ApiService) {}

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      this.showMessage('Please select a JPG, PNG, or WEBP image.', 'error');
      input.value = '';
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      this.showMessage('Image size must be less than 1.5 MB.', 'error');
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.testimonial.image = reader.result;
      }
    };
    reader.onerror = () => {
      this.showMessage('Unable to read the selected image.', 'error');
      input.value = '';
    };
    reader.readAsDataURL(file);
  }

  ngOnInit(): void {
    this.getTestimonials();
  }

  emptyForm(): Testimonial {
    return {
      name: '',
      course: '',
      quote: '',
      image: '',
      rating: 5,
      isVerified: true,
      isActive: true
    };
  }

  // GET ALL TESTIMONIALS
  getTestimonials(): void {
    this.loading = true;

    this.api.get(this.apiUrl).subscribe({
      next: (res: any) => {
        this.testimonials = Array.isArray(res.data)
          ? res.data
          : [];

        this.loading = false;
      },
      error: (err: any) => {
        console.error('Get testimonials error:', err);
        this.loading = false;
        this.showMessage('Unable to load testimonials.', 'error');
      }
    });
  }

  // GET SINGLE TESTIMONIAL
  getTestimonialById(id: string): void {
    this.api.get(`${this.apiUrl}/${id}`).subscribe({
      next: (res: any) => {
        if (res.success && res.data) {
          this.testimonial = { ...res.data };
          this.editingId = id;
          this.isEditing = true;
        }
      },
      error: (err: any) => {
        console.error(err);
        this.showMessage('Unable to load testimonial.', 'error');
      }
    });
  }

  // ADD TESTIMONIAL
  addTestimonial(): void {
    if (!this.validateForm()) return;

    this.submitting = true;

    this.api.post(this.apiUrl, this.testimonial).subscribe({
      next: (res: any) => {
        this.submitting = false;

        if (res.success) {
          this.showMessage(
            res.message || 'Testimonial added successfully!'
          );

          this.resetForm();
          this.getTestimonials();
        } else {
          this.showMessage(res.message || 'Unable to add testimonial.', 'error');
        }
      },
      error: (err: any) => {
        this.submitting = false;
        console.error(err);
        this.showMessage(
          err.error?.message || 'Something went wrong.',
          'error'
        );
      }
    });
  }

  // UPDATE TESTIMONIAL
  updateTestimonial(): void {
    if (!this.editingId || !this.validateForm()) return;

    this.submitting = true;

    this.api.put(
      `${this.apiUrl}/${this.editingId}`,
      this.testimonial
    ).subscribe({
      next: (res: any) => {
        this.submitting = false;

        if (res.success) {
          this.showMessage(
            res.message || 'Testimonial updated successfully!'
          );

          this.resetForm();
          this.getTestimonials();
        } else {
          this.showMessage(res.message || 'Unable to update testimonial.', 'error');
        }
      },
      error: (err: any) => {
        this.submitting = false;
        console.error(err);
        this.showMessage(
          err.error?.message || 'Update failed.',
          'error'
        );
      }
    });
  }

  // EDIT BUTTON
  editTestimonial(item: Testimonial): void {
    if (!item._id) return;
    this.getTestimonialById(item._id);
  }

  // DELETE TESTIMONIAL
  deleteTestimonial(item: Testimonial): void {
    if (!item._id) return;

    const confirmDelete = confirm(
      `Are you sure you want to delete ${item.name}'s testimonial?`
    );

    if (!confirmDelete) return;

    this.api.delete(
      `${this.apiUrl}/${item._id}`
    ).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.showMessage(
            res.message || 'Testimonial deleted successfully!'
          );
          this.getTestimonials();

          if (this.editingId === item._id) {
            this.resetForm();
          }
        } else {
          this.showMessage(res.message || 'Delete failed.', 'error');
        }
      },
      error: (err: any) => {
        console.error(err);
        this.showMessage(
          err.error?.message || 'Unable to delete testimonial.',
          'error'
        );
      }
    });
  }

  // FORM VALIDATION
  validateForm(): boolean {
    if (
      !this.testimonial.name.trim() ||
      !this.testimonial.course.trim() ||
      !this.testimonial.quote.trim()
    ) {
      this.showMessage(
        'Please fill in all required fields.',
        'error'
      );
      return false;
    }

    if (
      this.testimonial.rating < 1 ||
      this.testimonial.rating > 5
    ) {
      this.showMessage('Rating must be between 1 and 5.', 'error');
      return false;
    }

    return true;
  }

  // SAVE FORM
  saveTestimonial(): void {
    if (this.isEditing) {
      this.updateTestimonial();
    } else {
      this.addTestimonial();
    }
  }

  // RESET FORM
  resetForm(): void {
    this.testimonial = this.emptyForm();
    this.isEditing = false;
    this.editingId = null;
    if (this.imageInput) {
      this.imageInput.nativeElement.value = '';
    }
  }

  // SEARCH AND FILTER
  get filteredTestimonials(): Testimonial[] {
    return this.testimonials.filter(item => {
      const search = this.searchText.toLowerCase();

      const matchesSearch =
        item.name.toLowerCase().includes(search) ||
        item.course.toLowerCase().includes(search) ||
        item.quote.toLowerCase().includes(search);

      const matchesStatus =
        this.selectedStatus === 'all' ||
        (this.selectedStatus === 'active' && item.isActive) ||
        (this.selectedStatus === 'inactive' && !item.isActive);

      return matchesSearch && matchesStatus;
    });
  }

  showMessage(
    message: string,
    type: 'success' | 'error' = 'success'
  ): void {
    this.message = message;
    this.messageType = type;
  }

}
