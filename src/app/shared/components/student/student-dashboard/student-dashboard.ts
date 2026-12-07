import { Component, inject, OnInit, signal, DestroyRef } from '@angular/core';
import { StudentService } from '../../../service/student-service';
import { Istudent } from '../../../model/Istudent';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { MatFormField, MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  imports: [
    MatButtonModule,
    MatCardModule,
    RouterLink,
    MatFormField,
    MatLabel,
    MatInput,
    MatFormFieldModule,
    MatSelectModule,
    MatOption,
    MatIconModule,
  ],
  selector: 'app-student-dashboard',
  styleUrl: './student-dashboard.scss',
  templateUrl: './student-dashboard.html',
})
export class StudentDashboard implements OnInit {
  private _studentService = inject(StudentService);
  private destroyRef = inject(DestroyRef);
  getAll = signal<Istudent[]>([]);
  currentPage = signal(0);
  pageSize = signal(10);
  totalPages = signal(0);
  searchField = signal('Name');
  searchValue = signal('');
  isSearching = signal(false);
  private searchSubject = new Subject<{
    field: string;
    value: string;
  }>();
  ngOnInit(): void {
    this.loadStuentsByPagination();
    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(
          (previous, current) =>
            previous.field === current.field && previous.value === current.value,
        ),
        switchMap(({ field, value }) => {
          return this._studentService.searchStudents(field, value).pipe(
            catchError((error) => {
              console.error('Search API Error:', error);
              return of({ data: [] });
            }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        this.getAll.set(response.data);
      });
  }
  loadStuentsByPagination(): void {
    this._studentService.getstudentByPagination(this.currentPage(), this.pageSize()).subscribe({
      next: (res) => {
        this.getAll.set(res.data.content);
        this.totalPages.set(res.data.totalPages);
      },
      error: (err) => {
        console.log(err);
      },
    });
  }
  nextPage(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.currentPage.update((page) => page + 1);
      this.loadStuentsByPagination();
    }
  }
  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.update((page) => page - 1);
      this.loadStuentsByPagination();
    }
  }
  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim();
    this.searchValue.set(value);
    this.currentPage.set(0);
    if (value) {
      this.isSearching.set(true);
      this.searchSubject.next({
        field: this.searchField(),
        value: value,
      });
    } else {
      this.isSearching.set(false);
      this.loadStuentsByPagination();
    }
  }
  onSearchFieldChange(field: string): void {
    this.searchField.set(field);
    const value = this.searchValue().trim();
    if (value) {
      this.searchSubject.next({
        field: field,
        value: value,
      });
    }
  }

  clearSearch(): void {
    this.searchValue.set('');
    this.isSearching.set(false);
    this.currentPage.set(0);
    this.loadStuentsByPagination();
  }
}
