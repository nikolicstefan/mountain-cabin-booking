import { Routes } from '@angular/router';
import { HomepageComponent } from './components/homepage/homepage.component';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { ChangePasswordComponent } from './components/change-password/change-password.component';
import { AdminComponent } from './components/admin/admin.component';
import { OwnerComponent } from './components/owner/owner.component';
import { TouristComponent } from './components/tourist/tourist.component';

export const routes: Routes = [
  { path: "", component: HomepageComponent },
  { path: "register", component: RegisterComponent },
  { path: "login", component: LoginComponent },
  { path: "login/admin", component: LoginComponent },
  { path: "change-password", component: ChangePasswordComponent },
  { path: "admin", component: AdminComponent },
  { path: "owner", component: OwnerComponent },
  { path: "tourist", component: TouristComponent }
];
