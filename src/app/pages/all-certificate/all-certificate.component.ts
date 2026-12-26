
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as QRCode from 'qrcode';

import { ApiService } from 'src/app/services/api-services';

// ==========================================
// INTERFACES
// ==========================================

interface Exam {
  name: string;
  fullMarks: number;
  obtained: number;
  
}

interface Certificate {
  status: any;
  _id?: string;
  id?: string;
  serialNo: string;
  registrationNo: string;
  studentName: string;
  fatherName: string;
  motherName: string;
  dob: string;
  course: string;
  duration: string;
  trainingCenter: string;
  session: string;
  issueDate: string;
  photo: string;
  modules: string[];
  exams: Exam[];
  percentage?: number;
  grade?: string;
  result?: 'PASS' | 'FAIL';
 
}

interface CertificatePayload {
  serialNo: string;
  registrationNo: string;
  studentName: string;
  fatherName: string;
  motherName: string;
  dob: string;
  course: string;
  duration: string;
  trainingCenter: string;
  session: string;
  issueDate: string;
  photo: string;
  status: any;
  modules: string[];
  exams: Array<{
    subject: string;
    fullMarks: number;
    obtainedMarks: number;
  }>;
}

interface RawExam {
  name?: unknown;
  subject?: unknown;
  fullMarks?: unknown;
  obtained?: unknown;
  obtainedMarks?: unknown;
}

interface RawCertificate {
  _id?: unknown;
  id?: unknown;
  serialNo?: unknown;
  registrationNo?: unknown;
  studentName?: unknown;
  fatherName?: unknown;
  motherName?: unknown;
  dob?: unknown;
  course?: unknown;
  duration?: unknown;
  trainingCenter?: unknown;
  session?: unknown;
  issueDate?: unknown;
  photo?: unknown;
  modules?: unknown[];
  exams?: RawExam[];
  status? : unknown,
}

type PdfColor = [number, number, number];

// ==========================================
// COMPONENT
// ==========================================

@Component({
  selector: 'app-all-certificate',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './all-certificate.component.html',
  styleUrls: ['./all-certificate.component.css']
})
export class AllCertificateComponent implements OnInit {

  // ==========================================
  // API ENDPOINTS - UNCHANGED
  // ==========================================

  private readonly GET_API = '/certificate/getDatacertificate';
  private readonly CREATE_API = '/certificate/addDatacertificate';
  private readonly UPDATE_API = '/certificate/updateDatacertificate';
  private readonly DELETE_API = '/certificate/deleteDatacertificate';

  // ==========================================
  // PDF COLORS - UNCHANGED
  // ==========================================

  private readonly PDF = {
    navy: [18, 48, 88] as PdfColor,
    darkNavy: [12, 32, 62] as PdfColor,
    blue: [37, 99, 235] as PdfColor,
   gold: [0, 101, 243] as PdfColor,

    lightBlue: [239, 245, 253] as PdfColor,
    light: [246, 249, 253] as PdfColor,
    white: [255, 255, 255] as PdfColor,

    text: [39, 52, 73] as PdfColor,
    grey: [105, 117, 135] as PdfColor,

    green: [0, 125, 71] as PdfColor,
    red: [190, 45, 45] as PdfColor
  };

  // ==========================================
  // PDF FONT FAMILY
  // ==========================================

  private readonly PDF_FONT = {
    heading: 'times',
    body: 'helvetica',
    elegant: 'times'
  };

  // ==========================================
  // PDF FONT CONFIGURATION
  // All sizes are in PDF points (pt)
  // ==========================================

  private readonly FONT = {
    // Institute header
    institute: 25,
    instituteSubtitle: 13,
    tagline: 10,
    certification: 10,

    // Registration details
    registrationLabel: 10,
    registrationValue: 11,

    // Ribbon
    ribbonTitle: 17,
    ribbonSubtitle: 11,

    // Certificate content
    certificateIntro: 16,
    studentName: 15,
    completionText: 15,
    courseName: 15,

    // Student information
    infoLabel: 11.25,
    infoValue: 11.25,

    // Course modules
    moduleTitle: 10,
    moduleText: 10,

    // Wish message
    wishMessage: 13,

    // Marksheet table
    tableHeader: 10,
    tableBody: 10,
    tableFooter: 10,

    // Grade system
    gradeTitle: 9,
    gradeBody: 9,

    // Remarks
    remarksTitle: 9,
    remarksBody: 9,

    // QR code
    qrLabel: 10,

    // Signature
    signature: 10,

    // Footer
    footer: 9
  };

  // ==========================================
  // VARIABLES
  // ==========================================

  certificates: Certificate[] = [];
  selectedCertificate: Certificate | null = null;
  readonly maxDate = this.getTodayDate();
  private certificateBackgroundImage = '';

  form: Certificate = this.getEmptyForm();

  showForm = false;
  isEditing = false;

  loading = false;
  saving = false;

  deletingId: string | null = null;

  searchTerm = '';

  private filteredCache: Certificate[] = [];
  private filteredCacheSource: Certificate[] | null = null;
  private filteredCacheTerm = '';

  successMessage = '';
  apiError = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.getCertificates();
  }

  // ==========================================
  // EMPTY FORM
  // ==========================================

  private getEmptyForm(): Certificate {
    return {
      serialNo: '',
      registrationNo: '',
      studentName: '',
      fatherName: '',
      motherName: '',
      dob: '',
      course: 'ADCA',
      duration: '6 MONTH',
      trainingCenter: 'Career Groups Of Computer Education',
      session: '2026 - 2027',
      status:'',
      issueDate: this.getTodayDate(),
      photo: '',
      modules: [],
      exams: [
        {
          name: 'Written Examination',
          fullMarks: 100,
          obtained: 0
        }
      ]
    };
  }

  private getTodayDate(): string {
    const today = new Date();

    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');
  }

  private getNextSerialNumber(): string {
    const highestSerialNumber = this.certificates.reduce(
      (highest, certificate) => {
        const match = String(certificate.serialNo || '')
          .match(/(\d+)(?!.*\d)/);
        const number = match ? Number(match[1]) : 0;

        return Number.isFinite(number)
          ? Math.max(highest, number)
          : highest;
      },
      0
    );

    return `CG${String(highestSerialNumber + 1).padStart(4, '0')}`;
  }

  // ==========================================
  // GET CERTIFICATES
  // ==========================================

  getCertificates(): void {
    this.loading = true;
    this.apiError = '';

    this.api.get(this.GET_API).subscribe({
      next: (response: any) => {

        const records = this.extractCertificateRecords(response);

        if (!records) {
          console.error('Unexpected certificate response:', response);
          this.apiError = 'Unexpected certificate response format.';
          this.certificates = [];
          this.selectedCertificate = null;
          this.loading = false;
          return;
        }

        const selectedId = this.getId(this.selectedCertificate);

        this.certificates = records.map(item =>
          this.normalizeCertificate(item)
        );

        this.selectedCertificate =
          this.certificates.find(item =>
            this.getId(item) === selectedId
          ) || this.certificates[0] || null;

        this.loading = false;
      },

      error: (error: any) => {
        console.error('GET CERTIFICATE ERROR:', error);

        this.apiError =
          error?.error?.message ||
          error?.message ||
          'Unable to load certificates.';

        this.certificates = [];
        this.selectedCertificate = null;
        this.loading = false;
      }
    });
  }

  private extractCertificateRecords(
    response: unknown
  ): RawCertificate[] | null {
    if (Array.isArray(response)) {
      return response.filter(
        (item): item is RawCertificate => this.isRecord(item)
      );
    }

    if (!this.isRecord(response)) {
      return null;
    }

    if (this.hasCertificateFields(response)) {
      return [response];
    }

    const collectionKeys = [
      'data',
      'certificates',
      'certificate',
      'certificateData',
      'certificateList',
      'results',
      'result',
      'items',
      'records',
      'rows',
      'docs'
    ];

    for (const key of collectionKeys) {
      const nestedRecords = this.extractCertificateRecords(response[key]);

      if (nestedRecords) {
        return nestedRecords;
      }
    }

    return null;
  }

  private hasCertificateFields(
    value: Record<string, unknown>
  ): boolean {
    return [
      'serialNo',
      'registrationNo',
      'studentName',
      'course',
      'exams'
    ].some(key => key in value);
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }

  // ==========================================
  // NORMALIZE API DATA
  // ==========================================

  private normalizeCertificate(item: RawCertificate): Certificate {
    const exams: Exam[] = Array.isArray(item.exams)
      ? item.exams.map(exam => ({
          name: String(exam.name || exam.subject || ''),
          fullMarks: Number(exam.fullMarks) || 0,
          obtained: Number(
            exam.obtained ?? exam.obtainedMarks
          ) || 0
        }))
      : [];
    const percentage = this.calculatePercentage(
      this.calculateTotal(exams, 'fullMarks'),
      this.calculateTotal(exams, 'obtained')
    );

    return {
      _id: String(item._id || item.id || ''),
      id: String(item.id || item._id || ''),

      serialNo: String(item.serialNo || ''),
      registrationNo: String(item.registrationNo || ''),
      studentName: String(item.studentName || ''),
      fatherName: String(item.fatherName || ''),
      motherName: String(item.motherName || ''),
      dob: item.dob ? String(item.dob).substring(0, 10) : '',
       status: String(item.status || ''),
      course: String(item.course || ''),
      duration: String(item.duration || ''),
      trainingCenter: String(item.trainingCenter || ''),
      session: String(item.session || ''),

      issueDate: item.issueDate
        ? String(item.issueDate).substring(0, 10)
        : '',

      photo: String(item.photo || ''),

      modules: Array.isArray(item.modules)
        ? item.modules.map(module => {
            if (typeof module === 'string') {
              return module;
            }

            if (module && typeof module === 'object' && 'name' in module) {
              return String(module.name || '');
            }

            return '';
          })
        : [],

      exams,
      percentage,
      grade: this.getGrade(percentage),
      result: percentage >= 33 ? 'PASS' : 'FAIL'
    };
  }

  private getId(certificate: Certificate | null): string {
    return certificate?._id || certificate?.id || '';
  }

  get totalCertificates(): number {
    return this.certificates.length;
  }

  // ==========================================
  // CREATE
  // ==========================================

  createCertificate(): void {
    this.form = this.getEmptyForm();
    this.form.serialNo = this.getNextSerialNumber();

    this.isEditing = false;
    this.showForm = true;
    this.selectedCertificate = null;

    this.apiError = '';
    this.successMessage = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // ==========================================
  // CLOSE FORM
  // ==========================================

  closeForm(): void {
    this.showForm = false;
    this.isEditing = false;
    this.apiError = '';
  }

  // ==========================================
  // SAVE CERTIFICATE
  // ==========================================

  saveCertificate(certificateForm: NgForm): void {

    this.apiError = '';
    this.successMessage = '';

    if (!this.form.serialNo.trim()) {
      this.form.serialNo = this.getNextSerialNumber();
    }

    if (certificateForm.invalid) {
      certificateForm.control.markAllAsTouched();
      this.apiError = 'Please fill all required fields.';
      return;
    }

    if (!this.form.exams.length) {
      this.apiError = 'Please add at least one examination.';
      return;
    }

    const invalidExam = this.form.exams.some(exam =>
      !exam.name.trim() ||
      !Number.isFinite(Number(exam.fullMarks)) ||
      Number(exam.fullMarks) <= 0 ||
      !Number.isFinite(Number(exam.obtained)) ||
      Number(exam.obtained) < 0 ||
      Number(exam.obtained) > Number(exam.fullMarks)
    );

    if (invalidExam) {
      this.apiError =
        'Enter valid examination marks. Obtained marks cannot exceed full marks.';
      return;
    }

    if (
      !this.form.modules.length ||
      this.form.modules.every(module => !module.trim())
    ) {
      this.apiError = 'Please add at least one course module.';
      return;
    }

    const editingId = this.isEditing
      ? this.getId(this.selectedCertificate)
      : '';

    const duplicate = this.certificates.some(item =>
      item.serialNo.trim().toLowerCase() ===
        this.form.serialNo.trim().toLowerCase() &&
      this.getId(item) !== editingId
    );

    if (duplicate) {
      this.apiError = 'Serial number already exists.';
      return;
    }

    this.saving = true;

    const payload = this.preparePayload();

    if (this.isEditing) {

      if (!editingId) {
        this.apiError = 'Certificate ID is missing.';
        this.saving = false;
        return;
      }

      this.api.put(
        `${this.UPDATE_API}/${editingId}`,
        payload
      ).subscribe({

        next: (response: any) => {
          const responseError = this.getResponseError(
            response,
            'Unable to update certificate.'
          );

          if (responseError) {
            this.apiError = responseError;
            this.saving = false;
            return;
          }

          this.successMessage =
            response?.message || 'Certificate updated successfully.';

          this.saving = false;
          this.showForm = false;
          this.isEditing = false;

          this.getCertificates();
        },

        error: (error: any) => {
          console.error('UPDATE ERROR:', error);

          this.apiError = this.getErrorMessage(
            error,
            'Unable to update certificate.'
          );

          this.saving = false;
        }
      });

    } else {

      this.api.post(
        this.CREATE_API,
        payload
      ).subscribe({

        next: (response: any) => {
          const responseError = this.getResponseError(
            response,
            'Unable to create certificate.'
          );

          if (responseError) {
            this.apiError = responseError;
            this.saving = false;
            return;
          }

          this.successMessage =
            response?.message || 'Certificate created successfully.';

          this.saving = false;
          this.showForm = false;
          this.isEditing = false;

          this.getCertificates();
        },

        error: (error: any) => {
          console.error('CREATE ERROR:', error);

          this.apiError = this.getErrorMessage(
            error,
            'Unable to create certificate.'
          );

          this.saving = false;
        }
      });
    }
  }

  // ==========================================
  // MONGODB PAYLOAD - UNCHANGED
  // ==========================================

  private preparePayload(): CertificatePayload {
    return {
      serialNo: this.form.serialNo.trim(),
      registrationNo: this.form.registrationNo.trim(),
      studentName: this.form.studentName.trim(),
      fatherName: this.form.fatherName.trim(),
      motherName: this.form.motherName.trim(),
      dob: this.form.dob,
       status: this.form.status,

      course: this.form.course.trim(),
      duration: this.form.duration,
      trainingCenter: this.form.trainingCenter,
      session: this.form.session,

      issueDate: this.form.issueDate,
      photo: this.form.photo,

      modules: this.form.modules.filter(
        module => module.trim() !== ''
      ),

      exams: this.form.exams.map(exam => ({
        subject: exam.name.trim(),
        fullMarks: Number(exam.fullMarks),
        obtainedMarks: Number(exam.obtained)
      }))
    };
  }

  private getErrorMessage(error: any, fallback: string): string {
    return (
      error?.error?.message ||
      error?.error?.error ||
      error?.message ||
      fallback
    );
  }

  private getResponseError(
    response: any,
    fallback: string
  ): string | null {
    const status = String(response?.status ?? '').toLowerCase();
    const statusCode = Number(response?.statusCode ?? response?.code);
    const failed =
      response?.success === false ||
      response?.ok === false ||
      response?.saved === false ||
      response?.error === true ||
      ['error', 'failed', 'failure'].includes(status) ||
      (Number.isFinite(statusCode) && statusCode >= 400);

    return failed
      ? this.getErrorMessage(response, fallback)
      : null;
  }

  // ==========================================
  // EDIT CERTIFICATE
  // ==========================================

  editCertificate(certificate: Certificate): void {
    this.form = {
      ...certificate,
      modules: [...certificate.modules],
      exams: certificate.exams.map(exam => ({ ...exam }))
    };

    this.selectedCertificate = certificate;
    this.isEditing = true;
    this.showForm = true;

    this.apiError = '';
    this.successMessage = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // ==========================================
  // PREVIEW CERTIFICATE
  // ==========================================

  previewCertificate(certificate: Certificate): void {
    this.selectedCertificate = certificate;
    this.showForm = false;
    this.apiError = '';

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  // ==========================================
  // DELETE CERTIFICATE
  // ==========================================

  deleteCertificate(certificate: Certificate): void {
    const id = this.getId(certificate);

    if (!id) {
      this.apiError = 'Certificate ID not found.';
      return;
    }

    if (!window.confirm(
      `Are you sure you want to delete certificate ${certificate.serialNo}?`
    )) {
      return;
    }

    this.deletingId = id;
    this.apiError = '';
    this.successMessage = '';

    this.api.delete(`${this.DELETE_API}/${id}`).subscribe({
      next: (response: any) => {
        this.successMessage =
          response?.message || 'Certificate deleted successfully.';

        this.deletingId = null;

        if (this.getId(this.selectedCertificate) === id) {
          this.selectedCertificate = null;
        }

        this.getCertificates();
      },

      error: (error: any) => {
        console.error('DELETE ERROR:', error);

        this.apiError = this.getErrorMessage(
          error,
          'Unable to delete certificate.'
        );

        this.deletingId = null;
      }
    });
  }

  // ==========================================
  // MODULES
  // ==========================================

  addModule(): void {
    this.form.modules.push('');
  }

  removeModule(index: number): void {
    this.form.modules.splice(index, 1);
  }

  removeAllModules(): void {
    this.form.modules = [];
  }

  // ==========================================
  // EXAMS
  // ==========================================

  addExam(): void {
    this.form.exams.push({
      name: '',
      fullMarks: 100,
      obtained: 0
    });
  }

  removeExam(index: number): void {
    this.form.exams.splice(index, 1);
  }

  // ==========================================
  // PHOTO UPLOAD
  // ==========================================

  onPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.apiError = 'Please select a valid image.';
      input.value = '';
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      this.apiError = 'Image size must be less than 1.5 MB.';
      input.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      this.form.photo = reader.result as string;
      this.apiError = '';
    };

    reader.onerror = () => {
      this.apiError = 'Unable to read selected image.';
    };

    reader.readAsDataURL(file);
  }

  removePhoto(): void {
    this.form.photo = '';
  }

  // ==========================================
  // MARKS CALCULATION
  // ==========================================

  get totalMarks(): number {
    return this.calculateTotal(this.form.exams, 'fullMarks');
  }

  get obtainedMarks(): number {
    return this.calculateTotal(this.form.exams, 'obtained');
  }

  get percentage(): number {
    return this.calculatePercentage(
      this.totalMarks,
      this.obtainedMarks
    );
  }

  get grade(): string {
    return this.getGrade(this.percentage);
  }

  get result(): string {
    return this.percentage >= 33 ? 'PASS' : 'FAIL';
  }

  get selectedTotalMarks(): number {
    return this.calculateTotal(
      this.selectedCertificate?.exams || [],
      'fullMarks'
    );
  }

  get selectedObtainedMarks(): number {
    return this.calculateTotal(
      this.selectedCertificate?.exams || [],
      'obtained'
    );
  }

  get selectedPercentage(): number {
    return this.calculatePercentage(
      this.selectedTotalMarks,
      this.selectedObtainedMarks
    );
  }

  get selectedGrade(): string {
    return this.getGrade(this.selectedPercentage);
  }

  get selectedResult(): string {
    return this.selectedPercentage >= 33 ? 'PASS' : 'FAIL';
  }

  private calculateTotal(
    exams: Exam[],
    field: 'fullMarks' | 'obtained'
  ): number {
    return exams.reduce(
      (total, exam) => total + Number(exam[field] || 0),
      0
    );
  }

  private calculatePercentage(
    total: number,
    obtained: number
  ): number {
    return total > 0
      ? (obtained / total) * 100
      : 0;
  }

  private getGrade(percentage: number): string {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    if (percentage >= 33) return 'D';
    return 'F';
  }

  // ==========================================
  // SEARCH
  // ==========================================

  get filteredCertificates(): Certificate[] {
    const search = this.searchTerm.trim().toLowerCase();

    if (
      this.filteredCacheSource === this.certificates &&
      this.filteredCacheTerm === search
    ) {
      return this.filteredCache;
    }

    this.filteredCacheSource = this.certificates;
    this.filteredCacheTerm = search;
    this.filteredCache = search
      ? this.certificates.filter(certificate =>
          [
            certificate.serialNo,
            certificate.registrationNo,
            certificate.studentName,
            certificate.fatherName,
            certificate.motherName,
            certificate.dob,
            certificate.course,
            certificate.grade || '',
            certificate.result || ''
          ].some(value => value.toLowerCase().includes(search))
        )
      : this.certificates;

    return this.filteredCache;
  }

  trackById(index: number, item: Certificate): string {
    // Angular invokes trackBy functions without the component `this` context.
    return item._id || item.id || index.toString();
  }

  // ==========================================
  // DATE FORMAT
  // ==========================================

  formatDate(date: string): string {
    if (!date) return '';

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    });
  }

  // ==========================================
  // PDF IMAGE LOADER
  // ==========================================

  private loadPdfImage(path: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const image = new Image();

      image.onload = () => {
        try {
          const canvas = document.createElement('canvas');

          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;

          const context = canvas.getContext('2d');

          if (!context) {
            reject(new Error('Canvas context unavailable'));
            return;
          }

          context.drawImage(image, 0, 0);

          const format = path.toLowerCase().endsWith('.png')
            ? 'image/png'
            : 'image/jpeg';

          resolve(canvas.toDataURL(format, 0.95));
        } catch (error) {
          reject(error);
        }
      };

      image.onerror = () => {
        reject(new Error(`Image not found: ${path}`));
      };

      image.src = path;
    });
  }

  // ==========================================
  // IMAGE FORMAT
  // ==========================================

  private getImageFormat(image: string): 'PNG' | 'JPEG' {
    return image.startsWith('data:image/png') ? 'PNG' : 'JPEG';
  }

  // ==========================================
  // LOGO WATERMARK
  // ==========================================

  private drawWatermark(
    pdf: jsPDF,
    logo: string
  ): void {

    if (!logo) return;

    const w = pdf.internal.pageSize.getWidth();
    const h = pdf.internal.pageSize.getHeight();

    try {
      pdf.saveGraphicsState();

      pdf.setGState(
        new (pdf as any).GState({
          // 5.5% was too faint in the downloaded PDF. Keep it subtle,
          // but visible over the light certificate background.
          opacity: 0.12
        })
      );

      pdf.addImage(
        logo,
        this.getImageFormat(logo),
        w / 2 - 50,
        h / 2 - 50,
        100,
        100
      );

      pdf.restoreGraphicsState();

    } catch (error) {
      console.warn('Watermark error:', error);
    }
  }

  // ==========================================
  // CERTIFICATE FRAME
  // ==========================================

  private drawCertificateFrame(pdf: jsPDF): void {
    const w = pdf.internal.pageSize.getWidth();
    const h = pdf.internal.pageSize.getHeight();

    pdf.addImage(
      this.getCertificateBackgroundImage(),
      'PNG',
      0,
      0,
      w,
      h
    );

    pdf.setDrawColor(...this.PDF.navy);
    pdf.setLineWidth(1.3);
    pdf.rect(5, 5, w - 10, h - 10, 'S');

    pdf.setDrawColor(...this.PDF.gold);
    pdf.setLineWidth(0.65);
    pdf.rect(8, 8, w - 16, h - 16, 'S');

    pdf.setDrawColor(...this.PDF.navy);
    pdf.setLineWidth(0.3);
    pdf.rect(11, 11, w - 22, h - 22, 'S');
  }

  private getCertificateBackgroundImage(): string {
    if (this.certificateBackgroundImage) {
      return this.certificateBackgroundImage;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1697;

    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas context unavailable for certificate background.');
    }

    const gradient = context.createLinearGradient(
      0,
      canvas.height,
      canvas.width,
      0
    );
    gradient.addColorStop(0, '#f0f4fb');
    gradient.addColorStop(1, '#eff8f3');
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);

    this.certificateBackgroundImage = canvas.toDataURL('image/png');
    return this.certificateBackgroundImage;
  }

  // ==========================================
  // LOGO FALLBACK
  // ==========================================

  private drawLogoFallback(pdf: jsPDF): void {
    pdf.setFillColor(...this.PDF.navy);
    pdf.circle(33, 27, 14, 'F');

    pdf.setTextColor(...this.PDF.white);
    pdf.setFont(this.PDF_FONT.heading, 'bold');
    pdf.setFontSize(17);

    pdf.text('CG', 33, 32, { align: 'center' });
  }

  // ==========================================
  // INSTITUTE HEADER
  // ==========================================

  private drawInstituteHeader(
    pdf: jsPDF,
    logo: string,
    certificate: Certificate
  ): void {

    const w = pdf.internal.pageSize.getWidth();

    // Header layout: logo | institute identity | certificate references
    const logoX = 17;
    const logoY = 13;
    const logoSize = 27;

    if (logo) {
      try {
        pdf.addImage(
          logo,
          this.getImageFormat(logo),
          logoX,
          logoY,
          logoSize,
          logoSize
        );
      } catch {
        this.drawLogoFallback(pdf);
      }
    } else {
      this.drawLogoFallback(pdf);
    }

    // Subtle vertical separators create three clear header zones.
    pdf.setDrawColor(215, 225, 238);
    pdf.setLineWidth(0.35);
    pdf.line(48, 13, 48, 41);
    pdf.line(135, 13, 135, 41);

    // Institute identity - centered in its own column.
    const centerX = 91.5;

    pdf.setTextColor(...this.PDF.navy);
    pdf.setFont(this.PDF_FONT.heading, 'bold');
    pdf.setFontSize(20);
    pdf.text('CAREER GROUPS', centerX, 19.5, {
      align: 'center'
    });

    pdf.setTextColor(...this.PDF.blue);
    pdf.setFont(this.PDF_FONT.body, 'bold');
    pdf.setFontSize(11.5);
    pdf.text('OF COMPUTER EDUCATION', centerX, 25.5, {
      align: 'center'
    });

    pdf.setTextColor(...this.PDF.text);
    pdf.setFont(this.PDF_FONT.body, 'bold');
    pdf.setFontSize(10);
    pdf.text('LEARN • BUILD • GROW', centerX, 31, {
      align: 'center'
    });

    pdf.setFont(this.PDF_FONT.body, 'normal');
    pdf.setFontSize(8.6);
    pdf.setTextColor(...this.PDF.grey);
    pdf.text(
      'An ISO 9001:2015 Certified Institution',
      centerX,
      36.5,
      { align: 'center' }
    );

    // Fixed registration details highlighted in the header.
    const rightX = w - 17;
    const registrationCenterX = (137 + rightX) / 2;

    // Convert the requested 17px to PDF points (72pt per 96px).
    const headerReferenceFontSize = 17 * 72 / 96;
    pdf.setTextColor(...this.PDF.navy);
    pdf.setFont(this.PDF_FONT.body, 'bold');
    pdf.setFontSize(headerReferenceFontSize);
    pdf.text('Reg.No.:24/21', registrationCenterX, 24, {
      align: 'center'
    });

    pdf.setTextColor(...this.PDF.blue);
    pdf.setFontSize(headerReferenceFontSize);
    pdf.text('UDYAM-UP-16-0001084', registrationCenterX, 33, {
      align: 'center'
    });

    // Course strip
    pdf.setFillColor(...this.PDF.navy);
    pdf.roundedRect(17, 45, w - 34, 7, 1.5, 1.5, 'F');

    pdf.setTextColor(...this.PDF.white);
    pdf.setFont(this.PDF_FONT.body, 'bold');
    pdf.setFontSize(7.8);

    pdf.text(
      'DCA  |  ADCA  |  TALLY  |  DTP  |  CCC  |  WEB DESIGN  |  PROGRAMMING  |  OFFICE',
      w / 2,
      49.6,
      { align: 'center' }
    );
  }

  // ==========================================
  // RIBBON
  // ==========================================

  private drawRibbon(
    pdf: jsPDF,
    title: string,
    subtitle: string,
    y: number
  ): void {

    const w = pdf.internal.pageSize.getWidth();
    const x = 36;
    const width = w - 72;

    pdf.setFillColor(...this.PDF.darkNavy);
    pdf.roundedRect(x, y, width, 17, 2, 2, 'F');

    pdf.setTextColor(...this.PDF.white);
    pdf.setFont(this.PDF_FONT.heading, 'bold');
    pdf.setFontSize(this.FONT.ribbonTitle);

    pdf.text(title, w / 2, y + 7.8, {
      align: 'center'
    });

    pdf.setFont(this.PDF_FONT.body, 'bold');
    pdf.setFontSize(this.FONT.ribbonSubtitle);

    pdf.text(subtitle, w / 2, y + 13.2, {
      align: 'center'
    });
  }

  // ==========================================
  // LABEL AND VALUE
  // ==========================================

  private drawInfo(
    pdf: jsPDF,
    label: string,
    value: string,
    x: number,
    y: number,
    valueWidth = 45
  ): void {

    pdf.setFont(this.PDF_FONT.body, 'bold');
    pdf.setFontSize(this.FONT.infoLabel);
    pdf.setTextColor(...this.PDF.text);

    const colonX = x + 49;
    pdf.text(label, x, y);
    pdf.text(':', colonX, y);

    pdf.setFont(this.PDF_FONT.body, 'normal');
    pdf.setFontSize(this.FONT.infoValue);

    const valueX = colonX + 3;
    const lines = pdf.splitTextToSize(
      String(value || '-'),
      Math.max(0, valueWidth - (valueX - (x + 31)))
    );

    pdf.text(lines, valueX, y);
  }

  // ==========================================
  // STUDENT PHOTO
  // ==========================================

  private drawStudentPhoto(
    pdf: jsPDF,
    photo: string
  ): void {

    const x = 164;
    const y = 83;
    const width = 25;
    const height = 32;

    pdf.setFillColor(...this.PDF.lightBlue);
    pdf.setDrawColor(...this.PDF.gold);
    pdf.setLineWidth(0.7);

    pdf.roundedRect(
      x, y, width, height,
      1.5, 1.5, 'FD'
    );

    if (!photo) {
      pdf.setTextColor(...this.PDF.navy);
      pdf.setFont(this.PDF_FONT.body, 'bold');
      pdf.setFontSize(9);

      pdf.text(
        'PHOTO',
        x + width / 2,
        y + height / 2,
        { align: 'center' }
      );

      return;
    }

    try {
      pdf.addImage(
        photo,
        this.getImageFormat(photo),
        x + 1,
        y + 1,
        width - 2,
        height - 2
      );
    } catch (error) {
      console.warn('Student photo error:', error);
    }
  }


  // ==========================================
  // DIRECTOR SIGNATURE
  // ==========================================

  private drawDirectorSignature(
    pdf: jsPDF,
    x: number,
    y: number,
    signatureImage = ''
  ): void {

    if (signatureImage) {
      pdf.addImage(
        signatureImage,
        this.getImageFormat(signatureImage),
        x - 18,
        y - 13,
        36,
        12
      );
    }

    pdf.setDrawColor(...this.PDF.navy);
    pdf.setLineWidth(0.45);

    pdf.line(x - 19, y, x + 19, y);

    pdf.setTextColor(...this.PDF.text);
    pdf.setFont(this.PDF_FONT.heading, 'bold');
    pdf.setFontSize(this.FONT.signature);

    pdf.text('Director', x, y + 5, {
      align: 'center'
    });

    pdf.setFont(this.PDF_FONT.body, 'normal');
    pdf.setFontSize(8);

    pdf.text(
      'Career Groups Of Computer Education',
      x,
      y + 9,
      { align: 'center' }
    );
  }

  private drawControllerSignature(
    pdf: jsPDF,
    x: number,
    y: number,
    signatureImage = ''
  ): void {
    if (signatureImage) {
      pdf.addImage(
        signatureImage,
        this.getImageFormat(signatureImage),
        x - 18,
        y - 13,
        36,
        12
      );
    } else {
      // The reference certificate uses a handwritten-style controller name
      // above the signature line.
      pdf.setTextColor(...this.PDF.navy);
      pdf.setFont(this.PDF_FONT.heading, 'italic');
      pdf.setFontSize(16);
      pdf.text('Sandeep Yadav', x, y - 5, {
        align: 'center'
      });
    }

    pdf.setDrawColor(...this.PDF.navy);
    pdf.setLineWidth(0.45);
    pdf.line(x - 19, y, x + 19, y);

    pdf.setTextColor(...this.PDF.text);
    pdf.setFont(this.PDF_FONT.heading, 'bold');
    pdf.setFontSize(this.FONT.signature);
    pdf.text('Controller of Examination', x, y + 5, {
      align: 'center'
    });
  }

  // ==========================================
  // QR CODE
  // ==========================================

  private async generateCertificateQR(
    certificate: Certificate
  ): Promise<string> {

    const qrText =
      'https://careergroups.in/verify?serial=' +
      encodeURIComponent(certificate.serialNo) +
      '&registration=' +
      encodeURIComponent(certificate.registrationNo);

    return QRCode.toDataURL(qrText, {
      width: 400,
      margin: 1,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#003069',
        light: '#FFFFFF'
      }
    });
  }

  // ==========================================
  // CERTIFICATE FOOTER
  // ==========================================

  private drawCertificateFooter(pdf: jsPDF): void {

    const w = pdf.internal.pageSize.getWidth();
    const h = pdf.internal.pageSize.getHeight();

    pdf.setFillColor(...this.PDF.navy);
    pdf.rect(11, h - 17, w - 22, 8, 'F');

    pdf.setTextColor(...this.PDF.white);
    pdf.setFont(this.PDF_FONT.body, 'normal');
    pdf.setFontSize(this.FONT.footer);

    pdf.text(
      'www.careergroups.in',
      24,
      h - 11.5
    );

    pdf.text(
      'info@careergroups.info',
      w / 2,
      h - 11.5,
      { align: 'center' }
    );

    pdf.text(
      'LEARN | BUILD | GROW',
      w - 24,
      h - 11.5,
      { align: 'right' }
    );
  }

  // ==========================================
  // PAGE 1 - CERTIFICATE
  // ==========================================

  private drawCertificatePage(
    pdf: jsPDF,
    certificate: Certificate,
    logo: string,
    qrCode: string,
    directorSignature = '',
    controllerSignature = ''
  ): void {

    const w = pdf.internal.pageSize.getWidth();

    this.drawCertificateFrame(pdf);
    this.drawInstituteHeader(pdf, logo, certificate);

    this.drawRibbon(
      pdf,
      'CERTIFICATE',
      'OF COURSE COMPLETION',
      57
    );

    const contentX = 42;

    // Certificate introduction
    pdf.setTextColor(...this.PDF.text);
    pdf.setFont(this.PDF_FONT.heading, 'normal');
    pdf.setFontSize(this.FONT.certificateIntro);

    pdf.text(
      'This is to certify that',
      contentX,
      88,
      { align: 'left' }
    );

    // Student name
    pdf.setTextColor(...this.PDF.navy);
    pdf.setFont(this.PDF_FONT.elegant, 'bold');
    pdf.setFontSize(this.FONT.studentName);

    const studentName = pdf.splitTextToSize(
      (certificate.studentName || 'Student Name').toUpperCase(),
      88
    );

    pdf.text(
      studentName,
      contentX,
      96,
      { align: 'left' }
    );

    // Student photo
    this.drawStudentPhoto(pdf, certificate.photo);

    // Completion text
    pdf.setTextColor(...this.PDF.text);
    pdf.setFont(this.PDF_FONT.heading, 'normal');
    pdf.setFontSize(this.FONT.completionText);

    pdf.text(
      'has successfully completed the',
      contentX,
      103,
      { align: 'left' }
    );

    // Course name
    pdf.setTextColor(...this.PDF.navy);
    pdf.setFont(this.PDF_FONT.heading, 'bold');
    pdf.setFontSize(this.FONT.courseName);

    const courseName = pdf.splitTextToSize(
      (certificate.course || '-').toUpperCase(),
      150
    );

    pdf.text(
      courseName,
      contentX,
      111,
      { align: 'left' }
    );

    pdf.setTextColor(...this.PDF.text);
    pdf.setFont(this.PDF_FONT.heading, 'normal');
    pdf.setFontSize(this.FONT.completionText);
    pdf.text(
      'with dedication and commitment, demonstrating the',
      contentX,
      121,
      { align: 'left' }
    );
    pdf.text(
      'required knowledge and skills throughout the course.',
      contentX,
      125,
      { align: 'left' }
    );

    // Percentage
    const percentage = this.calculatePercentage(
      this.calculateTotal(certificate.exams, 'fullMarks'),
      this.calculateTotal(certificate.exams, 'obtained')
    );

    // Certificate information
    const info: [string, string][] = [
      ['Student Registration No.', certificate.registrationNo],
      ['Certificate No.', certificate.serialNo],
      ['Course Duration', certificate.duration],
      ['Grade / Result', `${this.getGrade(percentage)} / ${percentage.toFixed(2)}%`],
      ['Issue Date', this.formatDate(certificate.issueDate)],
      ['Session', certificate.session]
    ];

    let infoY = 145;

    info.forEach(([label, value]) => {
      this.drawInfo(pdf, label, value, 24, infoY, 125);
      infoY += 6.5;
    });

    // Course modules
    const moduleY = 187;
    const modules = (certificate.modules || [])
      .flatMap(item => item.split(','))
      .map(item => item.trim())
      .filter(item => item.length > 0);

    const leftModules = modules.filter((_, i) => i % 2 === 0);
    const rightModules = modules.filter((_, i) => i % 2 !== 0);
    const moduleRows = Math.ceil(modules.length / 2);
    const moduleRowSpacing = 5;
    const moduleBoxHeight = Math.max(
      29,
      17 + Math.max(0, moduleRows - 1) * moduleRowSpacing
    );

    pdf.setFillColor(...this.PDF.light);
    pdf.setDrawColor(...this.PDF.navy);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(
      20, moduleY,
      w - 40, moduleBoxHeight,
      1.5, 1.5, 'FD'
    );

    pdf.setFillColor(...this.PDF.navy);
    pdf.roundedRect(
      20, moduleY,
      65, 7,
      1, 1, 'F'
    );

    pdf.setTextColor(...this.PDF.white);
    pdf.setFont(this.PDF_FONT.body, 'bold');
    pdf.setFontSize(this.FONT.moduleTitle);
    pdf.text('COURSE MODULES COVERED', 23, moduleY + 4.8);

    pdf.setTextColor(...this.PDF.text);
    pdf.setFont(this.PDF_FONT.body, 'normal');
    pdf.setFontSize(this.FONT.moduleText);

    leftModules.forEach((item, i) => {
      const y = moduleY + 13 + i * moduleRowSpacing;

      pdf.setFillColor(...this.PDF.blue);
      pdf.circle(25, y - 1, 1, 'F');

      pdf.text(
        pdf.splitTextToSize(item, 72),
        29,
        y
      );
    });

    rightModules.forEach((item, i) => {
      const y = moduleY + 13 + i * moduleRowSpacing;

      pdf.setFillColor(...this.PDF.blue);
      pdf.circle(108, y - 1, 1, 'F');

      pdf.text(
        pdf.splitTextToSize(item, 68),
        112,
        y
      );
    });

    // Wish message
    pdf.setFont(this.PDF_FONT.heading, 'italic');
    pdf.setFontSize(this.FONT.wishMessage);
    pdf.setTextColor(...this.PDF.navy);

    const wishY = moduleY + moduleBoxHeight + 8;
    pdf.text(
      'We wish you a bright future and success in your career.',
      w / 2,
      wishY,
      { align: 'center' }
    );

    // QR
    const qrY = wishY + 7;
    pdf.addImage(qrCode, 'PNG', 22, qrY, 20, 20);

    pdf.setTextColor(...this.PDF.text);
    pdf.setFont(this.PDF_FONT.body, 'normal');
    pdf.setFontSize(this.FONT.qrLabel);

   



    this.drawDirectorSignature(
      pdf,
      w * 0.35,
      249,
      directorSignature
    );
    this.drawControllerSignature(
      pdf,
      w * 0.65,
      249,
      controllerSignature
    );

    this.drawCertificateFooter(pdf);
    this.drawWatermark(pdf, logo);
  }

  // ==========================================
  // PAGE 2 - MARKSHEET STUDENT DETAILS
  // ==========================================

  private drawMarksheetInfo(
    pdf: jsPDF,
    certificate: Certificate
  ): void {

    const w = pdf.internal.pageSize.getWidth();
    const x = 17;
    const y = 76;
    const width = w - 34;
    const height = 31;

    // Student information card
    pdf.setFillColor(248, 251, 255);
    pdf.setDrawColor(190, 205, 225);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(x, y, width, height, 2, 2, 'FD');

    // Center divider
    pdf.setDrawColor(195, 210, 230);
    pdf.setLineWidth(0.35);
    pdf.line(108, y + 2, 108, y + height - 2);

    const leftDetails: [string, string][] = [
      ['Student Name', certificate.studentName],
      ["Father's Name", certificate.fatherName],
      ["Mother's Name", certificate.motherName],
      ['Date of Birth', this.formatDate(certificate.dob)],
      ['Course Name', certificate.course],
    ];

    const rightDetails: [string, string][] = [
      ['Certificate No.', certificate.serialNo],
      ['Student Registration No.', certificate.registrationNo],
      ['Date of Issue', this.formatDate(certificate.issueDate)],
      ['Duration', certificate.duration],
      ['Session', certificate.session]
    ];

    const drawField = (
      label: string,
      value: string,
      labelX: number,
      colonX: number,
      valueX: number,
      rowY: number,
      valueWidth: number
    ): void => {

      pdf.setFont(this.PDF_FONT.body, 'bold');
      pdf.setFontSize(9.2);
      pdf.setTextColor(25, 55, 91);
      const actualColonX = Math.max(
        colonX,
        labelX + pdf.getTextWidth(label) + 2
      );
      const actualValueX = Math.max(valueX, actualColonX + 4);
      const actualValueWidth = Math.max(
        0,
        valueWidth - (actualValueX - valueX)
      );
      pdf.text(label, labelX, rowY);
      pdf.text(':', actualColonX, rowY);

      const text = String(value || '-');
      let fontSize = 9.2;
      pdf.setFont(this.PDF_FONT.body, 'normal');

      while (fontSize > 7.4) {
        pdf.setFontSize(fontSize);
        if (pdf.getTextWidth(text) <= actualValueWidth) break;
        fontSize -= 0.2;
      }

      pdf.setFontSize(fontSize);
      pdf.setTextColor(39, 52, 73);
      pdf.text(text, actualValueX, rowY);
    };

    leftDetails.forEach(([label, value], i) => {
      drawField(label, value, 22, 53, 57, 82 + i * 5.5, 43);
    });

    rightDetails.forEach(([label, value], i) => {
      drawField(label, value, 110, 142, 146, 82 + i * 5.5, 44);
    });
  }

  // ==========================================
  // GRADE SYSTEM - ADVANCED THREE-COLUMN DESIGN
  // ==========================================

  private drawGradeSystem(
    pdf: jsPDF,
    x: number,
    y: number
  ): void {

    const width = 94;
    const height = 41;

    pdf.setFillColor(250, 252, 255);
    pdf.setDrawColor(190, 205, 225);
    pdf.setLineWidth(0.4);
    pdf.roundedRect(x, y, width, height, 1.8, 1.8, 'FD');

    // Header strip
    pdf.setFillColor(...this.PDF.navy);
    pdf.roundedRect(x, y, width, 7, 1.8, 1.8, 'F');
    pdf.rect(x, y + 4, width, 3, 'F');

    pdf.setTextColor(...this.PDF.white);
    pdf.setFont(this.PDF_FONT.body, 'bold');
    pdf.setFontSize(this.FONT.gradeTitle);
    pdf.text('GRADE SYSTEM', x + 4, y + 4.8);

    // Column headings
    pdf.setTextColor(100, 115, 135);
    pdf.setFont(this.PDF_FONT.body, 'bold');
    pdf.setFontSize(this.FONT.gradeBody);
    pdf.text('GRADE', x + 5, y + 11.5);
    pdf.text('PERCENTAGE', x + 24, y + 11.5);
    pdf.text('REMARKS', x + 61, y + 11.5);

    pdf.setDrawColor(215, 225, 238);
    pdf.line(x + 3, y + 13.5, x + width - 3, y + 13.5);

    const grades = [
      ['A+', '90 - 100%', 'Excellent'],
      ['A', '80 - 89%', 'Very Good'],
      ['B+', '70 - 79%', 'Good'],
      ['B', '60 - 69%', 'Average'],
      ['C', '50 - 59%', 'Satisfactory'],
      ['D', '33 - 49%', 'Pass'],
      ['F', 'Below 33%', 'Fail']
    ];

    grades.forEach((grade, i) => {
      const rowY = y + 17 + i * 3.25;

      if (i % 2 === 0) {
        pdf.setFillColor(239, 245, 253);
        pdf.roundedRect(x + 2, rowY - 2.3, width - 4, 3.0, 0.4, 0.4, 'F');
      }

      pdf.setFont(this.PDF_FONT.body, 'bold');
      pdf.setFontSize(this.FONT.gradeBody);
      pdf.setTextColor(...this.PDF.navy);
      pdf.text(grade[0], x + 5, rowY);

      pdf.setFont(this.PDF_FONT.body, 'normal');
      pdf.setTextColor(55, 70, 90);
      pdf.text(grade[1], x + 24, rowY);
      pdf.text(grade[2], x + 61, rowY);
    });
  }

  // ==========================================
  // REMARKS - CLEAN RESULT CARD
  // ==========================================

  private drawRemarks(
    pdf: jsPDF,
    x: number,
    y: number,
    percentage: number
  ): void {

    const width = 53;
    const height = 41;
    const passed = percentage >= 33;

    pdf.setFillColor(250, 252, 255);
    pdf.setDrawColor(190, 205, 225);
    pdf.setLineWidth(0.4);
    pdf.roundedRect(x, y, width, height, 1.8, 1.8, 'FD');

    pdf.setFillColor(...this.PDF.navy);
    pdf.roundedRect(x, y, width, 7, 1.8, 1.8, 'F');
    pdf.rect(x, y + 4, width, 3, 'F');

    pdf.setTextColor(...this.PDF.white);
    pdf.setFont(this.PDF_FONT.body, 'bold');
    pdf.setFontSize(this.FONT.remarksTitle);
    pdf.text('REMARKS', x + 4, y + 4.8);

    const remark = passed
      ? 'The candidate has successfully completed the course and demonstrated satisfactory academic performance.'
      : 'The candidate needs to improve examination performance.';

    pdf.setTextColor(45, 60, 80);
    pdf.setFont(this.PDF_FONT.body, 'normal');
    pdf.setFontSize(this.FONT.remarksBody);

    const lines = pdf.splitTextToSize(remark, width - 8);
    pdf.text(lines, x + 4, y + 13, { lineHeightFactor: 1.25 });

    pdf.setFont(this.PDF_FONT.body, 'bold');
    pdf.setFontSize(this.FONT.remarksBody);
    pdf.setTextColor(...(passed ? this.PDF.green : this.PDF.red));
    pdf.text(passed ? 'RESULT: PASS' : 'RESULT: FAIL', x + 4, y + 37);
  }

  // ==========================================
  // PAGE 2 - MARKSHEET
  // ==========================================

  private drawMarksheetPage(
    pdf: jsPDF,
    certificate: Certificate,
    logo: string,
    qrCode: string,
    directorSignature = '',
    controllerSignature = ''
  ): void {

    const w = pdf.internal.pageSize.getWidth();

    this.drawCertificateFrame(pdf);
    this.drawInstituteHeader(pdf, logo, certificate);

    this.drawRibbon(
      pdf,
      'MARK SHEET',
      'COURSE WISE PERFORMANCE',
      57
    );

    this.drawMarksheetInfo(pdf, certificate);

    const exams = certificate.exams || [];
    const total = this.calculateTotal(exams, 'fullMarks');
    const obtained = this.calculateTotal(exams, 'obtained');
    const percentage = this.calculatePercentage(total, obtained);

    // Compact table styling helps keep the result summary on page two.
    const examCount = Math.max(exams.length, 1);
    const tableFontSize = examCount > 12 ? 7 : examCount > 8 ? 8 : 8.5;
    const tablePadding = examCount > 12 ? 1.1 : examCount > 8 ? 1.5 : 2;
    const rowHeight = examCount > 12 ? 5 : examCount > 8 ? 5.8 : 6.5;

    autoTable(pdf, {
      startY: 111,
      margin: {
        left: 17,
        right: 17,
        top: 60,
        bottom: 105
      },
      head: [[
        'S.No.',
        'Subject / Module',
        'Max. Marks',
        'Obtained Marks',
        'Percentage',
        'Grade'
      ]],
      body: exams.map((exam, index) => {
        const examPercentage = this.calculatePercentage(
          Number(exam.fullMarks),
          Number(exam.obtained)
        );

        return [
          String(index + 1),
          exam.name || '-',
          String(exam.fullMarks),
          String(exam.obtained),
          examPercentage.toFixed(2) + '%',
          this.getGrade(examPercentage)
        ];
      }),
      foot: [[
        '',
        'TOTAL',
        String(total),
        String(obtained),
        percentage.toFixed(2) + '%',
        this.getGrade(percentage)
      ]],
      showFoot: 'lastPage',
      theme: 'grid',
      styles: {
        font: this.PDF_FONT.body,
        fontStyle: 'normal',
        fontSize: tableFontSize,
        textColor: [...this.PDF.text],
        fillColor: [255, 255, 255],
        lineColor: [190, 205, 225],
        lineWidth: 0.2,
        cellPadding: tablePadding,
        valign: 'middle',
        halign: 'center',
        minCellHeight: rowHeight,
        overflow: 'ellipsize'
      },
      headStyles: {
        fillColor: [...this.PDF.navy],
        textColor: [...this.PDF.white],
        font: this.PDF_FONT.body,
        fontStyle: 'bold',
        fontSize: 7.5,
        cellPadding: 2,
        halign: 'center'
      },
      alternateRowStyles: {
        fillColor: [...this.PDF.lightBlue]
      },
      footStyles: {
        fillColor: [...this.PDF.navy],
        textColor: [...this.PDF.white],
        font: this.PDF_FONT.body,
        fontStyle: 'bold',
        fontSize: 8,
        cellPadding: 2
      },
      columnStyles: {
        0: { cellWidth: 12 },
        1: { cellWidth: 'auto', halign: 'left' },
        2: { cellWidth: 22 },
        3: { cellWidth: 25 },
        4: { cellWidth: 23 },
        5: { cellWidth: 17 }
      },
      rowPageBreak: 'avoid'
    });

    // Keep the grade and remarks cards together on page two.
    const tableEndY = (pdf as any).lastAutoTable?.finalY || 120;
    const summaryY = Math.max(137, Math.min(tableEndY + 5, 183));

    this.drawGradeSystem(pdf, 17, summaryY);
    this.drawRemarks(pdf, 116, summaryY, percentage);

    // Final result sits directly below the two summary cards.
    // pdf.setTextColor(...(percentage >= 33 ? this.PDF.green : this.PDF.red));
    // pdf.setFont(this.PDF_FONT.body, 'bold');
    // pdf.setFontSize(10.5);
    // pdf.text(
    //   `FINAL RESULT: ${percentage >= 33 ? 'PASS' : 'FAIL'}`,
    //   w / 2,
    //   summaryY + 48,
    //   { align: 'center' }
    // );

    // QR verification moved to the bottom-left corner of page two.
    const qrX = 21;
    const qrY = 226;
    const qrSize = 18;

    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(190, 205, 225);
    pdf.setLineWidth(0.45);
    pdf.roundedRect(
      qrX - 1.2,
      qrY - 1.2,
      qrSize + 2.4,
      qrSize + 2.4,
      1.5,
      1.5,
      'FD'
    );

    pdf.addImage(
      qrCode,
      'PNG',
      qrX,
      qrY,
      qrSize,
      qrSize
    );

    pdf.setTextColor(...this.PDF.navy);
    pdf.setFont(this.PDF_FONT.body, 'bold');
    pdf.setFontSize(6.8);
    pdf.text(
      'SCAN TO VERIFY',
      qrX + qrSize / 2,
      qrY + qrSize + 5,
      { align: 'center' }
    );

    // Signature and footer remain in their original positions.

    this.drawDirectorSignature(
      pdf,
      w * 0.35,
      251,
      directorSignature
    );
    this.drawControllerSignature(
      pdf,
      w * 0.65,
      251,
      controllerSignature
    );
    this.drawCertificateFooter(pdf);
    this.drawWatermark(pdf, logo);
  }

  // ==========================================
  // DOWNLOAD TWO-PAGE PDF
  // ==========================================

  async downloadPdf(certificate: Certificate): Promise<void> {

    try {

      this.apiError = '';
      this.successMessage = '';

      if (!certificate) {
        throw new Error('Certificate data is missing.');
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      // Load institute logo
      let instituteLogo = '';

      try {
        instituteLogo = await this.loadPdfImage(
          'assets/image/logo.png'
        );
      } catch (error) {
        console.warn('Institute logo unavailable:', error);
      }

      let directorSignature = '';
      let controllerSignature = '';

      try {
        directorSignature = await this.loadPdfImage(
          'assets/image/director-signature.png'
        );
      } catch (error) {
        console.warn('Director signature unavailable:', error);
      }

      try {
        controllerSignature = await this.loadPdfImage(
          'assets/image/controller-signature.png'
        );
      } catch (error) {
        console.warn('Controller signature unavailable:', error);
      }

      // Generate QR code
      const qrCode = await this.generateCertificateQR(certificate);

      // PAGE 1: CERTIFICATE
      this.drawCertificatePage(
        pdf,
        certificate,
        instituteLogo,
        qrCode,
        directorSignature,
        controllerSignature
      );

      // PAGE 2: MARKSHEET
      pdf.addPage();

      this.drawMarksheetPage(
        pdf,
        certificate,
        instituteLogo,
        qrCode,
        directorSignature,
        controllerSignature
      );

      // Save PDF
      const safeSerial = (
        certificate.serialNo || 'Result'
      ).replace(/[^a-zA-Z0-9_-]/g, '_');

      pdf.save(`CGCE_Certificate_${safeSerial}.pdf`);

      this.successMessage =
        'Certificate and Mark Sheet PDF downloaded successfully.';

    } catch (error) {

      console.error('PDF GENERATION ERROR:', error);

      this.apiError =
        'Unable to generate PDF. Please check logo image, QR code and installed packages.';
    }
  }


  // PAGINATION
currentPage: number = 1;
pageSize: number = 5;

get totalPages(): number {
  return Math.ceil(this.filteredCertificates.length / this.pageSize);
}

get pages(): number[] {
  return Array.from(
    { length: this.totalPages },
    (_, i) => i + 1
  );
}

get paginatedCertificates(): any[] {

  const startIndex = (this.currentPage - 1) * this.pageSize;

  return this.filteredCertificates.slice(
    startIndex,
    startIndex + this.pageSize
  );

}

getEndIndex(): number {
  return Math.min(
    this.currentPage * this.pageSize,
    this.filteredCertificates.length
  );
}

goToPage(page: number): void {
  if (page >= 1 && page <= this.totalPages) {
    this.currentPage = page;
  }
}

previousPage(): void {
  if (this.currentPage > 1) {
    this.currentPage--;
  }
}

nextPage(): void {
  if (this.currentPage < this.totalPages) {
    this.currentPage++;
  }
}

// pageSize: number = 10;

changePageSize(size: number): void {
  this.pageSize = Number(size);
  this.currentPage = 1;
}
}
