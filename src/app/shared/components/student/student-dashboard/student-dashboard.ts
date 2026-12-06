import { Component, inject, OnInit, signal } from '@angular/core';
import { StudentService } from '../../../service/student-service';
import { Istudent } from '../../../model/Istudent';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';

@Component({
  imports: [MatButtonModule, MatCardModule, RouterLink],
  selector: 'app-student-dashboard',
  styleUrl: './student-dashboard.scss',
  templateUrl: './student-dashboard.html',
})
export class StudentDashboard implements OnInit {
  private _studentService = inject(StudentService);
  getAll = signal<Istudent[]>([]);
  currentPage = signal(0);
  pageSize = signal(10);
  totalPages = signal(0);

  ngOnInit(): void {
    this.loadStuentsByPagination();
  }

  // getAllData() {
  //   this._studentService.getAllStudent().subscribe({
  //     next: (res: any) => {
  //       this.getAll.set(res.data);
  //     },
  //     error: (err) => {
  //       console.log('API Error:', err);
  //     },
  //   });
  // }

  loadStuentsByPagination() {
    this._studentService.getstudentByPagination(this.currentPage(), this.pageSize()).subscribe({
      next: (res) => {
        this.getAll.set(res.data.content);
         this.totalPages.set(res.data.totalPages);
         console.log(this.totalPages());
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

 nextPage(): void {
  if (this.currentPage() < this.totalPages() - 1) {
    this.currentPage.update(page => page + 1);
    this.loadStuentsByPagination();
  }
}

 previousPage(): void {
  if (this.currentPage() > 0) {
    this.currentPage.update(page => page - 1);
    this.loadStuentsByPagination();
  }
}
}
