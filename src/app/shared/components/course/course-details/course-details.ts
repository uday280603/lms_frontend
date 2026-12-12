import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { Icourse } from '../../../model/Icourse';
import { CourseService } from '../../../service/course-service';

@Component({
  selector: 'app-course-details',
  imports: [MatButtonModule, MatCardModule, RouterLink],
  templateUrl: './course-details.html',
  styleUrl: './course-details.scss',
})
export class CourseDetails implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly courseService = inject(CourseService);

  readonly course = signal<Icourse | null>(null);
  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly notFound = signal(false);

  ngOnInit(): void {
    const courseId = Number(this.route.snapshot.paramMap.get('id'));
    if (!Number.isInteger(courseId) || courseId <= 0) {
      this.loading.set(false);
      this.notFound.set(true);
      return;
    }

    this.courseService.getAllCourses().subscribe({
      next: (response) => {
        const courses = Array.isArray(response) ? response : response.data;
        const course = courses.find((item) => item.courseId === courseId) ?? null;
        this.course.set(course);
        this.notFound.set(course === null);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      },
    });
  }

}
