import { Routes, RouterModule  } from '@angular/router';
import { LoginComponent } from './login/login/login.component';
import { RegisterComponent } from './Registeration/register/register.component';
import { notLoginGuard } from './guard/auth/notlogin.guard';
import { HomeComponent } from './home/home.component';
import { NewsFeedComponent } from './news-feed/news-feed.component';
import { NotfoundComponent } from './../app/notfound/notfound.component';
// import { StartDiagnosisComponent } from './start-diagnosis/start-diagnosis.component';

import { AboutComponent } from './about/about/about.component';
import { ProfileComponent } from './profile/profile.component';
import { TreatementSuggestionComponent } from './treatement-suggestion/treatement-suggestion.component';
import { LogoutComponent } from './logout/logout.component';

import { DoctorDashboardComponent } from './doctor-dashboard/doctor-dashboard.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { DoctorHomeComponent } from './doctor-home/doctor-home.component';
import { patientGuard } from './guards/patient.guard';
// import { SettingsComponent } from './settings/settings.component';
import { doctorGuard } from './guards/doctor.guard';
import { DoctorProfileComponent } from './doctor-profile/doctor-profile.component';
import { RandomForestComponent } from './random-forest/random-forest.component';
import { DecisionTreeComponent } from './decision-tree/decision-tree.component';
import { KnnComponent } from './knn/knn.component';
import { SvmComponent } from './svm/svm.component';

import { PatientHistoryComponent } from './patient-history/patient-history.component';
import { PatientsComponent } from './patients/patients.component';

import { DoctorComponent } from './doctor/doctor.component';
import { DoctorUploadScanComponent } from './doctoruploadscan/doctoruploadscan.component';
import { RecieveddiagnosisdoctorComponent } from './recieveddiagnosisdoctor/recieveddiagnosisdoctor.component';

import { NotificationsComponent } from './notifications/notifications.component';
import { ConnectWithDoctorComponent } from './connect-with-doctor/connect-with-doctor.component';
import { ReceivedDiagnosesComponent } from './recieved-diagnosis/recieved-diagnosis.component';
import { DoctorInboxComponent } from './doctor-inbox/doctor-inbox.component';
import { DoctorspageComponent } from './doctors-page/doctors-page.component';
import { PendingComponent } from './pending-patient/pending-patient.component';
import { DiagnosisResultComponent } from './diagnosisResult/diagnosisResult.component';
import { UploadImageComponent } from './upload-image/upload-image.component';
import { ScanViewComponent } from './scan-view/scan-view.component';
import { LoaderComponent } from './loader/loader.component';
import { DashboardAdminComponent } from './dasboard-admin/dasboard-admin.component';
import { ManageDiagnosesComponent } from './manage-diagnoses/manage-diagnoses.component';
import { ManageReportsComponent } from './manage-reports/manage-reports.component';
import { SystemSettingsComponent } from './system-settings/system-settings.component';
import { DiagnosisReportComponent } from './diagnosis-report/diagnosis-report.component';
import { CreateAdminComponent } from './create-admin/create-admin.component';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { ChatComponent } from './chat/chat.component';
import { CnnComponent } from './cnn/cnn.component';
import { ChatComponent as PatientChatComponent } from './patientchat/patientchat.component';
import { PatientStaticDataComponent } from './patient-static-data/patient-static-data.component';
import { DoctorCardComponent } from './doctor-card/doctor-card.component';
import { DoctorProfilePageComponent } from './doctor-profile-page/doctor-profile-page.component';


export const routes: Routes = [
    {path:'',redirectTo:'/home', pathMatch:'full'},
    {path:'home' , component: HomeComponent,title:'Home',canActivate:[notLoginGuard] },
    {path:'doctorhome' , component: DoctorHomeComponent,title:'Doctor Home',canActivate:[notLoginGuard] },
    {path:'news' , component: NewsFeedComponent,title:'Health Care',canActivate:[notLoginGuard] },
    {path:'about' , component: AboutComponent,title:'About System',canActivate:[notLoginGuard] },
    {path:'doctor' , component: DoctorComponent,title:'doctor',canActivate:[notLoginGuard] },
    // {path:'diagnosis' , component: StartDiagnosisComponent,title:'Start Diagnosis',canActivate:[notLoginGuard] },
    {path:'dashboard' , component: DashboardComponent,title:'DashBoard',canActivate:[patientGuard] },
    {path:'doctordashboard' , component: DoctorDashboardComponent,title:'Doctor Dashboard',canActivate:[doctorGuard] },

    {path:'pendingpatients' , component: PendingComponent,title:'Pending Patients',canActivate:[doctorGuard] },
    {path:'doctorspage' , component: DoctorspageComponent,title:'Doctors Page',canActivate:[doctorGuard] },
    {path:'doctor-profile-page/:id' , component:DoctorProfilePageComponent,title:'Doctors Profile Page',canActivate:[doctorGuard] },
    {path:'doctor-card' , component: DoctorCardComponent,title:'Doctors Profile Card',canActivate:[notLoginGuard] },

  {path:'chat', component:ChatComponent, title:'Chat', canActivate:[notLoginGuard]},
    // {path:'settings' , component: SettingsComponent,title:'setting',canActivate:[notLoginGuard] },
    {path:'uploadimage' , component: UploadImageComponent,title:'upload image',canActivate:[notLoginGuard] },
    {path:'scanview' , component: ScanViewComponent,title:'Scan view',canActivate:[notLoginGuard] },
    {path:'recievedDiagnosis' , component: ReceivedDiagnosesComponent,title:'recieved diagnosis',canActivate:[notLoginGuard] },
    {path:'diagnosisResult/:id' , component: DiagnosisResultComponent,title:'Diagnosis Result',canActivate:[notLoginGuard] },
    { path:'scan-view/:id' , component: ScanViewComponent,title:'Diagnosis Result',canActivate:[notLoginGuard]} ,
    {path:'patient-history' , component: PatientHistoryComponent,title:'Patient History',canActivate:[notLoginGuard] },
    {path:'doctoruploadscan', component: DoctorUploadScanComponent, title:'Doctor Upload Scan', canActivate:[notLoginGuard]},
    {path:'doctorinbox', component: DoctorInboxComponent, title:'Doctor Inbox', canActivate:[notLoginGuard]},
    {path:'recieveddiagnosisdoctor', component: RecieveddiagnosisdoctorComponent, title:'Recieved Diagnosis doctor', canActivate:[notLoginGuard]},
    {path:'chat', component: ChatComponent, title:'Chat', canActivate:[notLoginGuard]},
    {path:'PatientData', component: PatientStaticDataComponent, title:'Patient Data', canActivate:[notLoginGuard]},
    {path:'patientchat', component: PatientChatComponent, title:'Patient Chat', canActivate:[notLoginGuard]},
    {path:'random-forest' , component: RandomForestComponent,title:'Random Forest',canActivate:[notLoginGuard] },
    {path:'decisiontree' , component: DecisionTreeComponent,title:'Decision Tree',canActivate:[notLoginGuard] },
    {path:'knn' , component: KnnComponent,title:'K-Nearest Neighbor',canActivate:[notLoginGuard] },
    {path:'svm' , component: SvmComponent,title:'SVM',canActivate:[notLoginGuard] },
    {path:'patients', component: PatientsComponent, title:'Patients',canActivate:[notLoginGuard]},
    {path:'doctorprofile' , component: DoctorProfileComponent,title:'Profile',canActivate:[notLoginGuard] },
    {path:'notifications' , component: NotificationsComponent,title:'Notification',canActivate:[notLoginGuard] },
    {path:'treatment' , component: TreatementSuggestionComponent,title:'Treatment Suggestion',canActivate:[notLoginGuard] },
    {path:'profile' , component: ProfileComponent,title:'Profile',canActivate:[notLoginGuard] },
    {path:'loader' , component: LoaderComponent,title:'laoder',canActivate:[notLoginGuard] },
    {path:'login' , component: LoginComponent,title:'Login',canActivate:[notLoginGuard] },
    {path:'logout' , component: LogoutComponent,title:'Logout',canActivate:[notLoginGuard] },
    // {path:'forgetPassword', component:ForgetPasswordComponent, title:'Reset Password'},
    {path:'register', component: RegisterComponent, title:'Registration',canActivate:[notLoginGuard]},
    {path:'cnn', component: CnnComponent, title:'CNN SCAN',canActivate:[notLoginGuard]},
     {path:'error', component:NotfoundComponent,title:'404 error'},
     {path:'connect-with-doctor' , component: ConnectWithDoctorComponent,title:'connect with doctor ', canActivate:[patientGuard]},
    {path:'patientchat', component: PatientChatComponent, title:'Patient Chat', canActivate:[notLoginGuard]},

     { path: '', redirectTo: '/dasboard-admin', pathMatch: 'full' },
  { path: 'dasboard-admin', component: DashboardAdminComponent , title: 'Admin Dashboard' },
  { path: 'diagnoses', component: ManageDiagnosesComponent , title: 'Manage Diagnoses' },
  { path: 'reports', component: ManageReportsComponent, title: 'Manage Reports' },
  {path:'system-settings', component: SystemSettingsComponent , title: 'System Settings'},
  { path: 'diagnosis-report', component: DiagnosisReportComponent , title: 'Diagnosis Report' },
  { path: 'create-admin', component: CreateAdminComponent , title: 'Create Admin' },
  { path: 'change-password', component: ChangePasswordComponent , title: 'Change Password' },
  { path: 'manage-user', loadComponent: () => import('./manage-user/manage-user.component').then(m => m.ManageUsersComponent) ,title: 'Manage Users' },
];


