import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { form, FormField, email, min, minLength, pattern, required, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TeacherService } from '../../../service/teacher-service';
import { Snackbar } from '../../../service/snackbar';
import { Iteacher, IteacherRequest } from '../../../model/Iteacher';

interface TeacherFormValue {
  teacherName: string;
  teacherSurname: string;
  teacherEmail: string;
  teacherPassword: string;
  teacherPhone: string;
  teacherGender: 'Male' | 'Female' | 'Other' | '';
  teacherQualification: string;
  teacherExperience: number | null;
  teacherSpecialization: string;
  teacherAddress: string;
  teacherImage: string;
  teacherIsActive: boolean;
}

@Component({
  selector: 'app-teacher-form',
  imports: [FormField, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, RouterLink],
  templateUrl: './teacher-form.html',
  styleUrl: './teacher-form.scss',
})
export class TeacherForm implements OnInit {
  private readonly teacherService = inject(TeacherService);
  private readonly snackbar = inject(Snackbar);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly isEditMode = signal(false);
  readonly teacherId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly saving = signal(false);
  readonly teacherModel = signal<TeacherFormValue>({
    teacherName: '',
    teacherSurname: '',
    teacherEmail: '',
    teacherPassword: '',
    teacherPhone: '',
    teacherGender: '',
    teacherQualification: '',
    teacherExperience: null,
    teacherSpecialization: '',
    teacherAddress: '',
    teacherImage: '',
    teacherIsActive: true,
  });

  readonly teacherForm = form(this.teacherModel, (path) => {
    required(path.teacherName);
    minLength(path.teacherName, 2);
    validate(path.teacherName, (context) => context.value().trim() ? undefined : { kind: 'whitespace', message: 'Name cannot be blank.' });
    required(path.teacherSurname);
    minLength(path.teacherSurname, 2);
    validate(path.teacherSurname, (context) => context.value().trim() ? undefined : { kind: 'whitespace', message: 'Surname cannot be blank.' });
    required(path.teacherEmail);
    email(path.teacherEmail);
    required(path.teacherPhone);
    pattern(path.teacherPhone, /^\+?[0-9]{10,15}$/);
    required(path.teacherGender);
    required(path.teacherQualification);
    minLength(path.teacherQualification, 2);
    validate(path.teacherQualification, (context) => context.value().trim() ? undefined : { kind: 'whitespace', message: 'Qualification cannot be blank.' });
    required(path.teacherExperience);
    min(path.teacherExperience, 0);
    validate(path.teacherExperience, (context) => context.value() === null || Number.isInteger(context.value())
      ? undefined
      : { kind: 'integer', message: 'Experience must be a whole number of years.' });
    required(path.teacherSpecialization);
    minLength(path.teacherSpecialization, 2);
    validate(path.teacherSpecialization, (context) => context.value().trim() ? undefined : { kind: 'whitespace', message: 'Specialization cannot be blank.' });
    required(path.teacherAddress);
    minLength(path.teacherAddress, 2);
    validate(path.teacherAddress, (context) => context.value().trim() ? undefined : { kind: 'whitespace', message: 'Address cannot be blank.' });
    required(path.teacherImage);
    pattern(path.teacherImage, /^https?:\/\/.+/i);
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(id) || id <= 0) return;

    this.isEditMode.set(true);
    this.teacherId.set(id);
    this.loading.set(true);
    this.teacherService.getAllTeachers().subscribe({
      next: (response) => {
        const teachers = Array.isArray(response) ? response : response.data;
        const teacher = teachers.find((item) => item.teacherId === id);
        if (!teacher) {
          this.snackbar.openSnackbar('Teacher not found.');
          this.router.navigate(['/teachers']);
          return;
        }
        this.teacherModel.set({
          ...teacher,
          teacherPassword: '',
        });
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snackbar.openSnackbar('Unable to load teacher. Please try again.');
      },
    });
  }

  submit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.teacherForm().markAsTouched();

    if (this.teacherForm().invalid() || this.saving()) return;

    const teacher = this.teacherModel();
    if (teacher.teacherExperience === null) return;
    if (!this.isEditMode() && teacher.teacherPassword.trim().length < 8) {
      this.snackbar.openSnackbar('Password is required and must contain at least 8 characters.');
      return;
    }

    this.saving.set(true);
    const { teacherPassword, ...profileData } = teacher;
    const teacherData = {
      ...profileData,
      teacherName: teacher.teacherName.trim(),
      teacherSurname: teacher.teacherSurname.trim(),
      teacherEmail: teacher.teacherEmail.trim(),
      teacherPhone: teacher.teacherPhone.trim(),
      teacherGender: teacher.teacherGender as 'Male' | 'Female' | 'Other',
      teacherQualification: teacher.teacherQualification.trim(),
      teacherExperience: teacher.teacherExperience,
      teacherSpecialization: teacher.teacherSpecialization.trim(),
      teacherAddress: teacher.teacherAddress.trim(),
      teacherImage: teacher.teacherImage.trim(),
    };
    const request = this.isEditMode() && this.teacherId() !== null
      ? this.teacherService.updateTeacher({ ...teacherData, teacherId: this.teacherId()! })
      : this.teacherService.addTeacher({ ...teacherData, teacherPassword: teacherPassword.trim() } as IteacherRequest);

    request.subscribe({
      next: (response) => {
        if (!response.success) {
          this.snackbar.openSnackbar(response.message || 'Unable to save teacher. Please try again.');
          this.saving.set(false);
          return;
        }
        this.snackbar.openSnackbar(response.message || (this.isEditMode() ? 'Teacher updated successfully.' : 'Teacher created successfully.'));
        this.router.navigate(this.isEditMode() ? ['/teacher', this.teacherId()] : ['/teacher']);
      },
      error: (error: HttpErrorResponse) => {
        const message = (error.error as { message?: string } | null)?.message;
        this.snackbar.openSnackbar(message || `Unable to ${this.isEditMode() ? 'update' : 'create'} teacher. Please try again.`);
        this.saving.set(false);
      },
    });
  }
}
