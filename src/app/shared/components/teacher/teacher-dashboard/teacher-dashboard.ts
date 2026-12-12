import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import {MatIconModule} from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { TeacherService } from '../../../service/teacher-service';
@Component({
  selector: 'app-teacher-dashboard',
  imports: [MatButtonModule, RouterLink,MatIconModule],
  templateUrl: './teacher-dashboard.html',
  styleUrl: './teacher-dashboard.scss',
})
export class TeacherDashboard {
 private _teacherService =
  //  searchQuery:string =" " ;


  //  onSearch(searchInput:HTMLInputElement):void{
  //   this._teacherService.

  //  }
}
