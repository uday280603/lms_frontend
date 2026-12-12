import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Iteacher } from '../../../model/Iteacher';
import { TeacherService } from '../../../service/teacher-service';

@Component({
  selector: 'app-teacher-details',
  imports: [MatButtonModule, MatCardModule, RouterLink],
  templateUrl: './teacher-details.html',
  styleUrl: './teacher-details.scss',
})
export class TeacherDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly teacherService = inject(TeacherService);

  readonly teacher = signal<Iteacher | null>(null);
  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly notFound = signal(false);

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
