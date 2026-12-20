import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AllCertificateComponent } from './pages/all-certificate/all-certificate.component';
import { CoursesComponent } from './pages/courses/courses.component';
import { StudentDetailsComponent } from './pages/student-details/student-details.component';
import { GalleryComponent } from './pages/gallery/gallery.component';
import { TestimonialsComponent } from './pages/testimonials/testimonials.component';
import { AdminSectionComponent } from './pages/admin-section/admin-section.component';
import { AuthGuard } from './auth-service/auth.guard';
import { NewBranchApplicationComponent } from './pages/new-branch-application/new-branch-application.component';


const routes: Routes = [

      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'certificates', component: AllCertificateComponent },
      { path: 'allCourses', component: CoursesComponent },
      { path: 'student-details', component: StudentDetailsComponent },
      { path: 'gallery', component: GalleryComponent },
      { path: 'testimonials', component: TestimonialsComponent },
      {
        path: 'our-information',
        component: AdminSectionComponent,
        data: {
          title: 'Our Information',
          description: 'Manage your institute information and contact details.'
        }
      },
      {
        path: 'new-branch',
        component: NewBranchApplicationComponent,
        data: {
          title: 'New Branch',
          description: 'Add and manage your institute branches.'
        }
      },
      {
        path: 'enquiry',
        component: AdminSectionComponent,
        data: {
          title: 'Enquiry',
          description: 'View and manage student enquiries.'
        }
      },
      {
        path: 'admin/contact',
        component: AdminSectionComponent,
        data: {
          title: 'Contact Messages',
          description: 'View and manage contact messages from your website.'
        }
      },
    

  {
    path: '**',
    redirectTo: 'dashboard'
  }
   
];
// const routes: Routes = [
//   {
//     path: '',
//     canActivate: [AuthGuard],
//     children: [
//       { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
//       { path: 'dashboard', component: DashboardComponent },
//       { path: 'certificates', component: AllCertificateComponent },
//       { path: 'allCourses', component: CoursesComponent },
//       { path: 'student-details', component: StudentDetailsComponent },
//       { path: 'gallery', component: GalleryComponent },
//       { path: 'testimonials', component: TestimonialsComponent }
//     ]
//   },
//   {
//     path: '**',
//     redirectTo: 'dashboard'
//   }
// ];





@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
