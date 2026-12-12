import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Iteacher } from '../../../model/Iteacher';
import { TeacherService } from '../../../service/teacher-service';
import { form, FormField, min, minLength, required, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { CourseService } from '../../../service/course-service';
interface CourseFormValue {
  teacherId: number | null;
  courseName: string;
  courseDescription: string;
  courseDuration: string;
  courseFee: number | null;
  courseCategory: string;
  courseLevel: 'Beginner' | 'Intermediate' | 'Advanced' | '';
  courseImage: string;
  courseIsActive: boolean;
}

@Component({
  selector: 'app-course-form',
  imports: [FormField, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, RouterLink],
  templateUrl: './course-form.html',
  styleUrl: './course-form.scss',
})
export class CourseForm implements OnInit {
  private readonly teacherService = inject(TeacherService);
  private readonly courseService = inject(CourseService);
  private readonly router = inject(Router);
  readonly submitted = signal(false);
  readonly saving = signal(false);
  readonly submitError = signal('');

  readonly teachers = signal<Iteacher[]>([]);

  readonly teachersLoading = signal(true);

  readonly teachersLoadError = signal(false);

  readonly courseModel = signal<CourseFormValue>({
    teacherId: null,
    courseName: '',
    courseDescription: '',
    courseDuration: '',
    courseFee: null,
    courseCategory: '',
    courseLevel: '',
    courseImage: '',
    courseIsActive: true,
  });

  readonly courseForm = form(this.courseModel, (path) => {
    required(path.teacherId);
    required(path.courseName);
    minLength(path.courseName, 2);
    required(path.courseDescription);
    minLength(path.courseDescription, 10);
    required(path.courseDuration);
    required(path.courseFee);
    min(path.courseFee, 0);
    required(path.courseCategory);
    required(path.courseLevel);
    required(path.courseImage);
    for (const field of [path.courseName, path.courseDescription, path.courseDuration, path.courseCategory, path.courseImage]) {
      validate(field, (context) => context.value().trim() ? undefined : { kind: 'whitespace', message: 'This field cannot be blank.' });
    }
  });

  ngOnInit(): void {
    this.teacherService.getAllTeachers().subscribe({
      next: (response) => {
        const teachers = Array.isArray(response) ? response : response.data;
        this.teachers.set(teachers.filter((teacher) => teacher.teacherIsActive));
        this.teachersLoading.set(false);
      },
      error: () => {
        this.teachersLoadError.set(true);
        this.teachersLoading.set(false);
      },
    });
  }

  submit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.courseForm().markAsTouched();
    if (this.courseForm().invalid() || this.saving()) {
      return;
    }

    const course = this.courseModel();
    const duration = Number.parseFloat(course.courseDuration);
    if (course.teacherId === null || course.courseFee === null || !Number.isFinite(duration)) {
      this.submitError.set('Enter a valid course duration and complete all required fields.');
      return;
    }

    this.saving.set(true);
    this.submitError.set('');
    const courseData = {
      courseName: course.courseName.trim(),
      courseDescription: course.courseDescription.trim(),
      courseDuration: duration,
      courseFee: course.courseFee,
      courseCategory: course.courseCategory.trim(),
      courseLevel: course.courseLevel,
      courseIsActive: course.courseIsActive,
      courseImage: course.courseImage.trim(),
      teacherId: course.teacherId,
    };
    this.courseService.createCourse(courseData).subscribe({
      next: (response) => {
        this.courseService.lastCreatedCourse.set(response.data);
        this.router.navigate(['/courses']);
      },
      error: (error: HttpErrorResponse) => {
        const body: unknown = error.error;
        const serverMessage = typeof body === 'string'
          ? body
          : body && typeof body === 'object' && 'message' in body && typeof body.message === 'string'
            ? body.message
            : '';
        const message = error.status === 0
          ? 'Cannot reach the course server. Check that the backend is running and the course API URL is correct.'
          : serverMessage || `Course creation failed (${error.status} ${error.statusText}).`;
        this.submitError.set(message);
        this.saving.set(false);
      },
    });
  }
}
