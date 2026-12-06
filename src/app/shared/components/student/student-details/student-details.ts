import { Component, inject, OnInit, signal, Signal } from '@angular/core';
import { ActivatedRoute, Params } from '@angular/router';
import { StudentService } from '../../../service/student-service';
import { Istudent } from '../../../model/Istudent';
import { JsonPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { Snackbar } from '../../../service/snackbar';

@Component({
  imports: [JsonPipe ,MatCardModule,MatButtonModule],
  selector: 'app-student-details',
  styleUrl: './student-details.scss',
  templateUrl: './student-details.html',
})
export class StudentDetails implements OnInit {
  studentId!: number;
  getStudent = signal<Istudent | null>(null);

  _activatedRoute = inject(ActivatedRoute);
  _studentService = inject(StudentService);
  _snackbarService =  inject(Snackbar)

  ngOnInit(): void {
    this._activatedRoute.paramMap.subscribe((params) => {
      this.studentId = Number(params.get('id'));

      this.getById();
    });
  }

  getById() {
    this._studentService.getStudentById(this.studentId).subscribe({
      next: (res) => {
        this.getStudent.set(res.data);
        this._snackbarService.openSnackbar(res.message);
      },
      error: (err) => {
        console.log(err);
      },
    });
  }
}
