import { Routes } from '@angular/router';

import { Home } from './shared/components/navbar/home/home';
import { StudentDashboard } from './shared/components/student/student-dashboard/student-dashboard';
import { StudentDetails } from './shared/components/student/student-details/student-details';
import { StudentForm } from './shared/components/student/student-form/student-form';
import { TeacherDashboard } from './shared/components/teacher/teacher-dashboard/teacher-dashboard';
import { Contact } from './shared/components/contact/contact';

export const routes: Routes = [
  {
    path: '',
    component: Home,
  },

  {
    path: 'student',
    component: StudentDashboard,
  },

  {
    path: 'teacher/add',
    loadComponent: () => import('./shared/components/teacher/teacher-form/teacher-form').then((c) => c.TeacherForm),
  },

  {
    path: 'teacher/:id/edit',
    loadComponent: () => import('./shared/components/teacher/teacher-form/teacher-form').then((c) => c.TeacherForm),
  },

  {
    path: 'teacher/:id',
    loadComponent: () => import('./shared/components/teacher/teacher-details/teacher-details').then((c) => c.TeacherDetails),
  },

  {
    path: 'teacher',
    component: TeacherDashboard,
    pathMatch: 'full',
  },

  {
    path: 'student/add',
    component: StudentForm,
  },

  {
    path: 'student/:id',
    component: StudentDetails,
  },

  {
    path: 'student/:id/edit',
    component: StudentForm,
  },

  {
    path: 'courses/add',
    loadComponent: () => import('./shared/components/course/course-form/course-form').then((c) => c.CourseForm),
  },

  {
    path: 'courses/:id',
    loadComponent: () => import('./shared/components/course/course-details/course-details').then((c) => c.CourseDetails),
  },

  {
    path: 'courses',
    loadComponent: () => import('./shared/components/course/course-dashboard/course-dashboard').then((c) => c.CourseDashboard),
  },

  {
    path: 'teachers',
    loadComponent: () => import('./shared/components/teacher/teacher-dashboard/teacher-dashboard').then((c) => c.TeacherDashboard),
  },

  {
    path: 'about',
    loadComponent: () => import('./shared/components/about/about').then((c) => c.About),
  },

  {
    path: 'contact',
    component: Contact,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
