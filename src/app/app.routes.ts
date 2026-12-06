import { Routes } from '@angular/router';
import { Home } from './shared/components/navbar/home/home';
import { StudentDashboard } from './shared/components/student/student-dashboard/student-dashboard';
import { StudentDetails } from './shared/components/student/student-details/student-details';

export const routes: Routes = [
    {
        path :'',
        component :Home

    },
    {
        path :'student',
        component : StudentDashboard
    },
    {
        path :'student/:id',
        component : StudentDetails
    }
];
