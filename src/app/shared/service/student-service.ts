import { inject, Service } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { IApiResponse } from '../model/IApiResponse';
import { Istudent, IstudentRequest } from '../model/Istudent';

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
  addStudent(studentobj: IstudentRequest) {
    const ADD_API = `${this.BASE_URL}/add`;
    return this._http.post<IApiResponse<Istudent>>(ADD_API, studentobj);
  }

  updateStudentData(updatedObj: Istudent) {
    let UPDATE_API = `${this.BASE_URL}/update/${updatedObj.studentId}`;
    return this._http.put<IApiResponse<IstudentRequest>>(UPDATE_API, updatedObj);
  }
  deleteStudent(studentId: number) {
    let DELETE_API = `${this.BASE_URL}/delete/${studentId}`;
    return this._http.delete<IApiResponse<Istudent>>(DELETE_API);
  }

  searchStudents(field: string, value: string) {
    return this._http.get<any>(`${this.BASE_URL}/search`, {
      params: {
        field: field,
        value: value,
      },
    });
  }
}
