import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { IApiResponse } from '../model/IApiResponse';
import { Istudent } from '../model/Istudent';

@Service()
export class StudentService {
  _http = inject(HttpClient);

  BASE_URL = environment.STUDENT_URL;

  getAllStudent() {
    return this._http.get(this.BASE_URL);
  }

  getstudentByPagination(page: number, size: number) {
    return this._http.get<IApiResponse<any>>(
      `${this.BASE_URL}/pagination?page=${page}&size=${size}`,
    );
  }

  getStudentById(studentId: number) {
    const GET_ONE = `${this.BASE_URL}/get/${studentId}`;
    return this._http.get<IApiResponse<Istudent>>(GET_ONE);
  }
}
