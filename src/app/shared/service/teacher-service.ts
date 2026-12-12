import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { IApiResponse } from '../model/IApiResponse';
import { Iteacher, IteacherRequest } from '../model/Iteacher';

@Service()
export class TeacherService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.TEACHER_URL;

  getAllTeachers() {
    return this.http.get<IApiResponse<Iteacher[]> | Iteacher[]>(this.baseUrl);
  }

  addTeacher(teacher: IteacherRequest) {
    return this.http.post<IApiResponse<Iteacher>>(`${this.baseUrl}/add`, teacher);
  }
}
