export interface IteacherRequest {
  teacherName: string;
  teacherSurname: string;
  teacherEmail: string;
  teacherPassword: string;
  teacherPhone: string;
  teacherGender: 'Male' | 'Female' | 'Other';
  teacherQualification: string;
  teacherExperience: number;
  teacherSpecialization: string;
  teacherAddress: string;
  teacherImage: string;
  teacherIsActive: boolean;
}

export interface Iteacher extends Omit<IteacherRequest, 'teacherPassword'> {
  teacherId: number;
}
