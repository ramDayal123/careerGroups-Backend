
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from 'src/app/services/api-services';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.css']
})
export class AboutComponent implements OnInit {

  activeTab = 'hero';
  loading = false;
  message = '';

  // API URL
  private apiUrl = '/about/adminAbout';

  // MongoDB document ID
  aboutId: string | null = null;

  about: any = {};

  // DEFAULT ABOUT PAGE DATA
  private defaultAbout: any = {

    hero: {
      eyebrow: 'GET TO KNOW US',
      heading: 'Empowering learners to build a',
      highlightText: 'better future.',
      description: 'At Career Groups of Computer Education, we believe that quality computer education opens doors to new opportunities. We provide practical, affordable and career-focused learning that helps students build confidence and prepare for a successful future.',
      image: 'assets/image/about-hero.jpg',
      buttonText: 'Explore our courses',
      buttonLink: '/page/course',
      secondButtonText: 'Talk to us',
      secondButtonLink: '/page/contact',
      directorName: 'Mr. Sandeep Yadav',
      directorDesignation: 'Director, Career Groups of Computer Education',
      directorImage: 'assets/image/director.jpg'
    },

    missionVision: {
      eyebrow: 'OUR PURPOSE',
      heading: 'Learning with a clear direction.',
      description: 'We focus on helping learners understand technology and apply their knowledge with confidence.',

      missionTitle: 'Make useful skills accessible',
      missionDescription: 'Provide clear practical computer education that helps learners strengthen their knowledge, practice real skills and work toward their personal and professional goals.',
      missionIcon: 'book-open',

      visionTitle: 'Build confidence through learning',
      visionDescription: 'Create a supportive learning environment where students can explore technology, develop digital skills and prepare for new opportunities.',
      visionIcon: 'eye'
    },

    approach: {
      eyebrow: 'HOW WE HELP YOU LEARN',
      heading: 'A practical approach to',
      highlightText: 'digital education.',
      description: 'Learning becomes more meaningful when you can apply it. Our approach focuses on understandable lessons, regular practice and guidance throughout the learning journey.',
      image: 'assets/image/about-learning.jpg',
      buttonText: 'Find your course',
      buttonLink: '/page/course',

      points: [
        'Step-by-step learning',
        'Hands-on practical sessions',
        'Online and classroom options'
      ]
    },

    values: {
      eyebrow: 'WHAT MAKES US US',
      heading: 'Our values, our',
      highlightText: 'commitment.',
      description: 'The principles that shape our learning experience.',

      items: [
        {
          title: 'Clarity',
          description: 'Practical explanations to make learning understandable and simple.',
          icon: 'lightbulb'
        },
        {
          title: 'Practice',
          description: 'Consistent learning with practical exercises and projects.',
          icon: 'puzzle'
        },
        {
          title: 'Support',
          description: 'Encouragement, guidance and assistance throughout the learning journey.',
          icon: 'hand-heart'
        },
        {
          title: 'Growth',
          description: 'Helping learners build skills and move toward new opportunities.',
          icon: 'trending-up'
        }
      ]
    },

    isPublished: false
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.getAbout();
  }

  // CLONE DEFAULT DATA
  private getDefaultAbout(): any {
    return JSON.parse(JSON.stringify(this.defaultAbout));
  }

  // EXTRACT DATA FROM API RESPONSE
  private extractAbout(response: any): any {

    if (!response) return null;

    // Supports different API response formats
    let data = response.data || response.about || response;

    if (Array.isArray(data)) {
      data = data.length ? data[0] : null;
    }

    // Handle MongoDB document
    if (data?.about) {
      data = data.about;
    }

    if (!data || typeof data !== 'object') {
      return null;
    }

    return data;
  }

  // GET ABOUT DATA
  getAbout(): void {

    this.loading = true;
    this.message = '';

    this.api.get(this.apiUrl).subscribe({

      next: (response: any) => {

        const data = this.extractAbout(response);

        if (data) {

          this.aboutId = data._id || data.id || null;

          // Merge server data with defaults
          this.about = {
            ...this.getDefaultAbout(),
            ...data,

            hero: {
              ...this.defaultAbout.hero,
              ...data.hero
            },

            missionVision: {
              ...this.defaultAbout.missionVision,
              ...data.missionVision
            },

            approach: {
              ...this.defaultAbout.approach,
              ...data.approach,
              points: data.approach?.points ??
                [...this.defaultAbout.approach.points]
            },

            values: {
              ...this.defaultAbout.values,
              ...data.values,
              items: data.values?.items ??
                JSON.parse(JSON.stringify(this.defaultAbout.values.items))
            }
          };

          this.message = 'About data loaded successfully!';

        } else {

          this.aboutId = null;
          this.about = this.getDefaultAbout();
          this.message = 'Default About data loaded. Save to create a record.';
        }

        this.loading = false;
      },

      error: (error: any) => {

        console.error('GET ABOUT ERROR:', error);

        this.about = this.getDefaultAbout();
        this.aboutId = null;

        this.message = 'Unable to load API data. Default data loaded.';
        this.loading = false;
      }

    });
  }

  // SAVE ABOUT DATA
  // POST FOR NEW RECORD, PUT FOR EXISTING RECORD
  saveAbout(): void {

    if (this.loading) return;

    this.loading = true;
    this.message = '';

    const payload = {
      hero: this.about.hero,
      missionVision: this.about.missionVision,
      approach: this.about.approach,
      values: this.about.values,
      isPublished: this.about.isPublished
    };

    if (this.aboutId) {

      // UPDATE EXISTING DATA
      this.api.put(`${this.apiUrl}/${this.aboutId}`, payload ).subscribe({
        next: (response: any) => {
          const data = this.extractAbout(response);
          if (data?._id || data?.id) {
            this.aboutId = data._id || data.id;
          }

          this.message = response?.message ||
            'About page updated successfully!';

          this.loading = false;
        },

        error: (error: any) => {

          console.error('UPDATE ABOUT ERROR:', error);

          this.message = error?.error?.message ||
            'Unable to update About page.';

          this.loading = false;
        }

      });

    } else {

      // CREATE NEW DATA
      this.api.post(this.apiUrl, payload).subscribe({

        next: (response: any) => {

          const data = this.extractAbout(response);

          this.aboutId = data?._id || data?.id || null;

          this.message = response?.message ||
            'About page created successfully!';

          this.loading = false;

          // Refresh ID from database if not returned
          if (!this.aboutId) {
            this.getAbout();
          }
        },

        error: (error: any) => {

          console.error('CREATE ABOUT ERROR:', error);

          this.message = error?.error?.message ||
            'Unable to create About page.';

          this.loading = false;
        }

      });

    }
  }

  // DELETE ABOUT DATA
  deleteAbout(): void {

    if (!this.aboutId) {
      this.message = 'No About record found to delete.';
      return;
    }

    if (!confirm('Are you sure you want to delete About page data?')) {
      return;
    }

    this.loading = true;
    this.message = '';

    this.api.delete(
      `${this.apiUrl}/${this.aboutId}`
    ).subscribe({

      next: (response: any) => {

        this.aboutId = null;
        this.about = this.getDefaultAbout();

        this.message = response?.message ||
          'About data deleted successfully!';

        this.activeTab = 'hero';
        this.loading = false;
      },

      error: (error: any) => {

        console.error('DELETE ABOUT ERROR:', error);

        this.message = error?.error?.message ||
          'Unable to delete About data.';

        this.loading = false;
      }

    });
  }

  // RESET DEFAULT DATA
  resetDemo(): void {

    if (!confirm('Reset About page data to default values?')) {
      return;
    }

    this.about = this.getDefaultAbout();
    this.message = 'Default data restored. Click Save to update database.';
  }

  // SWITCH EDITOR TAB
  setTab(tab: string): void {
    this.activeTab = tab;
    this.message = '';
  }

  // IMAGE UPLOAD
  uploadImage(
    event: Event,
    section: string,
    field: string
  ): void {

    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.message = 'Please select a valid image.';
      input.value = '';
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      this.message = 'Image size must be below 1.5 MB.';
      input.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {

      this.about[section][field] = reader.result;

      this.message = 'Image uploaded. Click Save to update database.';
    };

    reader.onerror = () => {
      this.message = 'Unable to read image.';
    };

    reader.readAsDataURL(file);
    input.value = '';
  }

  // ADD LEARNING POINT
  addPoint(): void {
    this.about.approach.points.push('');
  }

  // REMOVE LEARNING POINT
  removePoint(index: number): void {
    this.about.approach.points.splice(index, 1);
  }

  // ADD VALUE CARD
  addValue(): void {

    this.about.values.items.push({
      title: 'New Value',
      description: 'Enter your value description.',
      icon: 'star'
    });
  }

  // REMOVE VALUE CARD
  removeValue(index: number): void {
    this.about.values.items.splice(index, 1);
  }

  // PUBLISH ABOUT PAGE
  publishDemo(): void {

    this.about.isPublished = true;
    this.saveAbout();
  }

}
