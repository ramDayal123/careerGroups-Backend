import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AllCertificateComponent } from './pages/all-certificate/all-certificate.component';
import { CoursesComponent } from './pages/courses/courses.component';
import { StudentDetailsComponent } from './pages/student-details/student-details.component';
import { GalleryComponent } from './pages/gallery/gallery.component';
import { TestimonialsComponent } from './pages/testimonials/testimonials.component';
import { AuthGuard } from './auth-service/auth.guard';


const routes: Routes = [

  {
    path: '',
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'certificates', component: AllCertificateComponent },
      { path: 'allCourses', component: CoursesComponent },
      { path: 'student-details', component: StudentDetailsComponent },
      { path: 'gallery', component: GalleryComponent },
      { path: 'testimonials', component: TestimonialsComponent }
    ]
  },

  {
    path: '**',
    redirectTo: 'dashboard'
  }

];





@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
