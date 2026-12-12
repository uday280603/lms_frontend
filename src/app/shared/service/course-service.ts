import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { Icourse } from '../model/Icourse';
import { Observable } from 'rxjs';
import { IApiResponse } from '../model/IApiResponse';

@Service()
export class CourseService {
    private http = inject(HttpClient) ;
     private baseURl = environment.COURSE_URL ;
     readonly lastCreatedCourse = signal<Icourse | null>(null);

     getAllCourses():Observable<IApiResponse<Icourse[]> | Icourse[]> {
           return this.http.get<IApiResponse<Icourse[]> | Icourse[]>(this.baseURl);
     }

     createCourse(newCourse:Omit<Icourse, 'courseId'>):Observable<IApiResponse<Icourse>>{
           return this.http.post<IApiResponse<Icourse>>(`${this.baseURl}/add`,newCourse);
     }


     
}

