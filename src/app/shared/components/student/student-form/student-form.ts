import { Component, inject, OnInit, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormField, MatFormFieldModule } from '@angular/material/form-field';
import { MatInput, MatInputModule } from '@angular/material/input';
import { MatOption, MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { form, FormField, minLength, required, maxLength, pattern } from '@angular/forms/signals';
import { Istudent, IstudentRequest } from '../../../model/Istudent';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { StudentService } from '../../../service/student-service';
import { Snackbar } from '../../../service/snackbar';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  imports: [
    MatFormFieldModule,
    MatInput,
    MatFormField,
    MatCardModule,
    MatSelectModule,
    FormField,
    MatButtonModule,
    MatOption,
  ],
  selector: 'app-student-form',
  styleUrl: './student-form.scss',
  templateUrl: './student-form.html',
})
export class StudentForm implements OnInit {
  isInEditMode = signal(false);
  newSkill = signal('');
  studentId!: number;
  studentobjToPatch!: Istudent;

  _activatedRoute = inject(ActivatedRoute);
  _routerService = inject(Router);

  StudentModel = signal<IstudentRequest>({
    studentName: '',
    studentSirname: '',
    studentAge: 0,
    studentEmail: '',
    studentPassword: '',
    gender: '',
    studentPhone: '',
    studentAddress: '',
    studentSkill: [],
    studentImage: '',
    studentClass: 1,
    studentDivision: 'A',
    studentIsActive: true,
  });

  serverErrors = signal<Record<string, string>>({});
  isSubmitting = signal(false);
  studentForm = form(this.StudentModel);

  fieldError(field: string): string | undefined {
    return this.serverErrors()[field];
  }

  private showApiErrors(response: unknown): void {
    const body = response instanceof HttpErrorResponse ? response.error : response;
    if (typeof body === 'object' && body !== null) {
      const payload = body as Record<string, unknown>;
      const rawErrors = payload['errors'] ?? payload['validationErrors'];
      if (typeof rawErrors === 'object' && rawErrors !== null) {
        const mapped: Record<string, string> = {};
        const fieldNames = new Map(
          Object.keys(this.StudentModel()).map((name) => [name.toLowerCase(), name]),
        );
        for (const [key, value] of Object.entries(rawErrors)) {
          const message = Array.isArray(value) ? value.join(' ') : value;
          const field = fieldNames.get(key.split('.').at(-1)!.toLowerCase());
          if (field && typeof message === 'string') mapped[field] = message;
        }
        this.serverErrors.set(mapped);
      }
    }
    const message =
      typeof body === 'object' && body !== null && 'message' in body &&
      typeof body.message === 'string'
        ? body.message
        : response instanceof HttpErrorResponse
          ? response.message
          : 'Please correct the highlighted fields.';
    this._snackbarService.openSnackbar(message);
  }
  ngOnInit(): void {
    this._activatedRoute.params.subscribe((params: Params) => {
      const id = params['id'];

      if (id) {
        this.studentId = Number(id);
        this.isInEditMode.set(true);
        this.patchData();
      } else {
        this.isInEditMode.set(false);
      }
    });
  }
  _studentService = inject(StudentService);
  _snackbarService = inject(Snackbar);
  _router = inject(Router);

  addSkill(): void {
    const skill = this.newSkill().trim();

    if (skill && !this.StudentModel().studentSkill.includes(skill)) {
      this.StudentModel.update((student) => ({
        ...student,
        studentSkill: [...student.studentSkill, skill],
      }));

      this.newSkill.set('');
    }
  }

  removeSkill(index: number): void {
    this.StudentModel.update((student) => ({
      ...student,
      studentSkill: student.studentSkill.filter((_, i) => i !== index),
    }));
  }
  onAddStudent(eve: Event) {
    eve.preventDefault();
    let STUDENT_OBJ: IstudentRequest = {
      ...this.StudentModel(),
    };
    this.serverErrors.set({});
    this.isSubmitting.set(true);
    this._studentService.addStudent(STUDENT_OBJ).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        if (!res.success) {
          this.showApiErrors(res);
          return;
        }
        this._snackbarService.openSnackbar(res.message);
        this._router.navigate(['student']);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.showApiErrors(err);
      },
    });
  }

  patchData() {
    this._studentService.getStudentById(this.studentId).subscribe({
      next: (res) => {
        this.studentobjToPatch = res.data;

        this.StudentModel.set({
          ...this.studentobjToPatch,
        });

        console.log('Patched Student:', this.StudentModel());
      },
      error: (err) => {
        this._snackbarService.openSnackbar(err.message);
      },
    });
  }

  onUpdateStudent() {
    let UPDATED_OBJ: Istudent = {
      ...this.StudentModel(),
      studentId: this.studentId,
    };
    this.serverErrors.set({});
    this.isSubmitting.set(true);
    this._studentService.updateStudentData(UPDATED_OBJ).subscribe({
      next: (res) => {
        this.isSubmitting.set(false);
        if (!res.success) {
          this.showApiErrors(res);
          return;
        }
        this._snackbarService.openSnackbar(res.message);
        this._router.navigate(['student']);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.showApiErrors(err);
      },
    });
  }
}
