import { Routes } from '@angular/router';
import { HomepageComponent } from './components/homepage/homepage.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { LoginComponent } from './components/auth/login/login.component';
import { ChangePasswordComponent } from './components/auth/change-password/change-password.component';
import { ProfileComponent } from './components/users/profile/profile.component';
import { AdminComponent } from './components/users/admin/admin.component';

export const routes: Routes = [
  { path: "", component: HomepageComponent },

  { path: "auth/register", component: RegisterComponent },
  { path: "auth/login", component: LoginComponent },
  { path: "admin/login", component: LoginComponent },
  { path: "auth/change-password", component: ChangePasswordComponent },

  { path: "tourist/profile", component: ProfileComponent },

  { path: "owner/profile", component: ProfileComponent },

  { path: "admin", component: AdminComponent }
];
