import { Component, signal } from '@angular/core';
import { form, FormField, min, minLength, required, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';

interface CourseFormValue {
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
export class CourseForm {
  readonly submitted = signal(false);
  readonly courseModel = signal<CourseFormValue>({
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

  submit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.courseForm().markAsTouched();
  }
}
