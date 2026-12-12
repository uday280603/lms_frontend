import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../../service/course-service';
import { Icourse } from '../../../model/Icourse';
import { MatButtonModule } from '@angular/material/button';
@Component({
  selector: 'app-course-dashboard',
  templateUrl: './course-dashboard.html',
  styleUrl: './course-dashboard.scss',
  imports: [RouterLink, MatButtonModule],
})
export class CourseDashboard implements OnInit {
  private readonly courseService = inject(CourseService);
  readonly courses = signal<Icourse[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal(false);

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading.set(true);
    this.loadError.set(false);
    this.courseService.getAllCourses().subscribe({
      next: (response) => {
        const courses = Array.isArray(response) ? response : response.data;
        const lastCreated = this.courseService.lastCreatedCourse();
        const includesLastCreated = lastCreated && courses.some((course) => course.courseId === lastCreated.courseId);
        this.courses.set(lastCreated && !includesLastCreated ? [lastCreated, ...courses] : courses);
        this.loading.set(false);
      },
      error: () => {
        const lastCreated = this.courseService.lastCreatedCourse();
        this.courses.set(lastCreated ? [lastCreated] : []);
        this.loadError.set(true);
        this.loading.set(false);
      },
    });
  }
}
