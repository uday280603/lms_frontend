import { inject, Service } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { IApiResponse } from '../model/IApiResponse';
import { Iteacher, IteacherRequest } from '../model/Iteacher';
import { map, Observable } from 'rxjs';

@Service()
export class TeacherService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.TEACHER_URL;

  addTeacher(teacher: IteacherRequest) {
    return this.http.post<IApiResponse<Iteacher>>(`${this.baseUrl}/add`, teacher);
  }

  searchTeacher(query:string):Observable<Iteacher[]>{
           const params = new HttpParams()
                              .set('search',query.trim()) ;
        return this.http.get<{success:true, data:Iteacher[]}>(this.baseUrl,{params})
                .pipe(map(response=>response.data))
  }
}
