import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { Iteacher } from '../../../model/Iteacher';
import { TeacherService } from '../../../service/teacher-service';
import { GetConfirm } from '../../navbar/get-confirm/get-confirm';
import { Snackbar } from '../../../service/snackbar';

@Component({
  selector: 'app-teacher-details',
  imports: [MatButtonModule, MatCardModule, RouterLink],
  templateUrl: './teacher-details.html',
  styleUrl: './teacher-details.scss',
})
export class TeacherDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly teacherService = inject(TeacherService);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);
  private readonly snackbar = inject(Snackbar);

  readonly teacher = signal<Iteacher | null>(null);
  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly notFound = signal(false);

  onRemoveTeacher(teacherId: number): void {
    const config = new MatDialogConfig<string>();
    config.width = 'min(100%, 450px)';
    config.maxWidth = 'calc(100vw - 32px)';
    config.disableClose = true;
    config.data = `Are you sure you want to remove the teacher with ID ${teacherId}?`;

    this.dialog.open(GetConfirm, config).afterClosed().subscribe((confirmed: boolean | undefined) => {
      if (!confirmed) {
        return;
      }

      this.teacherService.deleteTeacher(teacherId).subscribe({
        next: (response) => {
          this.snackbar.openSnackbar(response.message);
          this.router.navigate(['/teacher']);
        },
        error: () => this.snackbar.openSnackbar('Unable to delete teacher. Please try again.'),
      });
    });
  }

  ngOnInit(): void {
    const teacherId = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(teacherId) || teacherId <= 0) {
      this.loading.set(false);
      this.notFound.set(true);
      return;
    }

    this.teacherService.getAllTeachers().subscribe({
      next: (response) => {
        const teachers = Array.isArray(response) ? response : response.data;
        const teacher = teachers.find((item) => item.teacherId === teacherId) ?? null;
        this.teacher.set(teacher);
        this.notFound.set(teacher === null);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      },
    });
  }
}
