import { Component, computed, inject, OnInit, signal } from '@angular/core';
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
  /** Zero-based index of the page currently displayed. */
  readonly currentPage = signal(0);
  readonly pageSize = signal(10);
  readonly totalElements = signal(0);
  readonly totalPages = signal(0);

  readonly isFirstPage = computed(() => this.currentPage() === 0);
  readonly isLastPage = computed(() => this.currentPage() >= this.totalPages() - 1);
  readonly firstItem = computed(() => this.currentPage() * this.pageSize() + 1);
  readonly lastItem = computed(() => this.currentPage() * this.pageSize() + this.teachers().length);

  ngOnInit(): void {
    this.loadPage(0);
  }

  previousPage(): void {
    if (!this.loading() && !this.isFirstPage()) {
      this.loadPage(this.currentPage() - 1);
    }
  }

  nextPage(): void {
    if (!this.loading() && !this.isLastPage()) {
      this.loadPage(this.currentPage() + 1);
    }
  }

  private loadPage(page: number): void {
    this.loading.set(true);
    this.loadError.set(false);
    this.teacherService.getTeachersByPage(page, this.pageSize()).subscribe({
      next: ({ data }) => {
        // The requested page can fall past the end if teachers were removed; show the last one instead.
        if (data.content.length === 0 && data.totalPages > 0 && page >= data.totalPages) {
          this.loadPage(data.totalPages - 1);
          return;
        }
        this.teachers.set(data.content);
        this.currentPage.set(page);
        this.totalElements.set(data.totalElements);
        this.totalPages.set(data.totalPages);
        this.loading.set(false);
      },
      error: () => {
        // Keep the last successful page so the pager stays consistent and can be used to retry.
        this.loadError.set(true);
        this.loading.set(false);
      },
    });
  }
}
