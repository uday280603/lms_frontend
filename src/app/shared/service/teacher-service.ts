import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { IApiResponse } from '../model/IApiResponse';
import { IPage } from '../model/IPage';
import { Iteacher, IteacherRequest } from '../model/Iteacher';

@Service()
export class TeacherService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.TEACHER_URL;

  getAllTeachers() {
    return this.http.get<IApiResponse<Iteacher[]> | Iteacher[]>(this.baseUrl);
  }

  getTeachersByPage(page: number, size: number) {
    return this.http.get<IApiResponse<IPage<Iteacher>>>(`${this.baseUrl}/pagination`, {
      params: { page, size },
    });
  }

  searchTeachers(field: string, value: string) {
    return this.http.get<IApiResponse<Iteacher[]>>(`${this.baseUrl}/search`, {
      params: { field, value },
    });
  }

  addTeacher(teacher: IteacherRequest) {
    return this.http.post<IApiResponse<Iteacher>>(`${this.baseUrl}/add`, teacher);
  }

  updateTeacher(teacher: Iteacher) {
    return this.http.put<IApiResponse<Iteacher>>(`${this.baseUrl}/update/${teacher.teacherId}`, teacher);
  }

  deleteTeacher(teacherId: number) {
    return this.http.delete<IApiResponse<Iteacher>>(`${this.baseUrl}/delete/${teacherId}`);
  }

}
