import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { Iteacher } from '../../../model/Iteacher';
import { TeacherService } from '../../../service/teacher-service';

@Component({
  selector: 'app-teacher-dashboard',
  imports: [MatButtonModule, RouterLink],
  templateUrl: './teacher-dashboard.html',
  styleUrl: './teacher-dashboard.scss',
})
export class TeacherDashboard implements OnInit {
  private readonly teacherService = inject(TeacherService);
  readonly teachers = signal<Iteacher[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal(false);

  ngOnInit(): void {
    this.teacherService.getAllTeachers().subscribe({
      next: (response) => {
        this.teachers.set(Array.isArray(response) ? response : response.data);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      },
    });
  }
}
