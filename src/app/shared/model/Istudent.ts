export interface Istudent {
  studentId: number;
  studentName: string;
  studentSirname: string;
  studentAge: number;
  studentEmail: string;
  studentPassword : string;
  gender: string;
  studentClass : number;
  studentDivision : 'A' | 'B' | 'C'
  studentPhone: string;
  studentAddress: string;
  studentSkill: string[];
  studentImage: string;
  studentIsActive: boolean;
}


export interface IstudentRequest {
  studentName: string;
  studentSirname: string;
  studentAge: number;
  studentEmail: string;
  studentPassword: string;
  gender: string;
    studentClass : number;
  studentDivision : 'A' | 'B' | 'C'
  studentPhone: string;
  studentAddress: string;
  studentSkill: string[];
  studentImage: string;
  studentIsActive: boolean;
}