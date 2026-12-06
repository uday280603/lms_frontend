import { Component, inject, OnInit, signal, Signal } from '@angular/core';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { StudentService } from '../../../service/student-service';
import { Istudent } from '../../../model/Istudent';
import { JsonPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { Snackbar } from '../../../service/snackbar';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { GetConfirm } from '../../navbar/get-confirm/get-confirm';

@Component({
  imports: [MatCardModule, MatButtonModule, RouterLink],
  selector: 'app-student-details',
  styleUrl: './student-details.scss',
  templateUrl: './student-details.html',
})
export class StudentDetails implements OnInit {
  studentId!: number;
  getStudent = signal<Istudent | null>(null);

  _activatedRoute = inject(ActivatedRoute);
  _studentService = inject(StudentService);
  _snackbarService = inject(Snackbar);
  _matDialog = inject(MatDialog);
  _router = inject(Router);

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

  onRemoveStudent(removeId: number) {
    let config = new MatDialogConfig();
    config.width = '450px';
    config.disableClose = true;
    config.data = `Are you sure to remove the student with id ${removeId}..?`;
    let _matRef = this._matDialog.open(GetConfirm, config);
    _matRef.afterClosed().subscribe((res) => {
      if (res) {
        this._studentService.deleteStudent(removeId).subscribe({
          next: (res) => {
            this._snackbarService.openSnackbar(res.message);
            this._router.navigate(['student']);
          },
          error: (err) => {
            this._snackbarService.openSnackbar(err);
          },
        });
      }
    });
  }
}
