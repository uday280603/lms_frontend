import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';
import { of, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, filter, switchMap } from 'rxjs/operators';
import { Iteacher } from '../../../model/Iteacher';
import { TeacherService } from '../../../service/teacher-service';

@Component({
  selector: 'app-teacher-dashboard',
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    RouterLink,
  ],
  templateUrl: './teacher-dashboard.html',
  styleUrl: './teacher-dashboard.scss',
})
export class TeacherDashboard implements OnInit {
  private readonly teacherService = inject(TeacherService);
  private readonly destroyRef = inject(DestroyRef);
  readonly teachers = signal<Iteacher[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal(false);
  /** Zero-based index of the page currently displayed. */
  readonly currentPage = signal(0);
  readonly pageSize = signal(10);
  readonly totalElements = signal(0);
  readonly totalPages = signal(0);

  readonly searchField = signal('Name');
  readonly searchValue = signal('');
  readonly isSearching = signal(false);
  private readonly searchSubject = new Subject<{ field: string; value: string }>();

  readonly isFirstPage = computed(() => this.currentPage() === 0);
  readonly isLastPage = computed(() => this.currentPage() >= this.totalPages() - 1);

  ngOnInit(): void {
    this.loadPage(0);
    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(
          (previous, current) => previous.field === current.field && previous.value === current.value,
        ),
        // Empty values only reset distinctUntilChanged after a clear; they never hit the API.
        filter(({ value }) => value !== ''),
        switchMap(({ field, value }) =>
          this.teacherService.searchTeachers(field, value).pipe(
            catchError(() => of({ data: [] as Iteacher[] })),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        if (this.isSearching()) {
          this.teachers.set(response.data);
        }
      });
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

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim();
    this.searchValue.set(value);
    if (value) {
      this.isSearching.set(true);
      this.loadError.set(false);
      this.searchSubject.next({ field: this.searchField(), value });
    } else {
      this.clearSearch();
    }
  }

  onSearchFieldChange(field: string): void {
    this.searchField.set(field);
    const value = this.searchValue();
    if (value) {
      this.searchSubject.next({ field, value });
    }
  }

  clearSearch(): void {
    this.searchValue.set('');
    this.isSearching.set(false);
    // Let the same query run again after the search is cleared.
    this.searchSubject.next({ field: '', value: '' });
    this.loadPage(0);
  }

  private loadPage(page: number): void {
    this.loading.set(true);
    this.loadError.set(false);
    this.teacherService.getTeachersByPage(page, this.pageSize()).subscribe({
      next: ({ data }) => {
        // A search started while this page was loading takes priority over it.
        if (this.isSearching()) {
          this.loading.set(false);
          return;
        }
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
