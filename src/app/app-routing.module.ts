import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { AllCertificateComponent } from './pages/all-certificate/all-certificate.component';
import { CoursesComponent } from './pages/courses/courses.component';
import { StudentDetailsComponent } from './pages/student-details/student-details.component';
import { GalleryComponent } from './pages/gallery/gallery.component';

const routes: Routes = [

  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'certificates', component: AllCertificateComponent },
  { path: 'allCourses', component: CoursesComponent },
  { path: 'student-details', component: StudentDetailsComponent },
  { path: 'gallery', component: GalleryComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
