import { Routes } from '@angular/router';
import { HomepageComponent } from './components/homepage/homepage.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { LoginComponent } from './components/auth/login/login.component';
import { ChangePasswordComponent } from './components/auth/change-password/change-password.component';
import { ProfileComponent } from './components/users/profile/profile.component';
import { AdminComponent } from './components/users/admin/admin.component';
import { guestGuard } from './guards/guest/guest.guard';
import { userGuard } from './guards/user/user.guard';
import { adminGuard } from './guards/admin/admin.guard';
import { touristGuard } from './guards/tourist/tourist.guard';
import { ownerGuard } from './guards/owner/owner.guard';

export const routes: Routes = [
  { path: "", component: HomepageComponent },

  { path: "auth/register", component: RegisterComponent, canActivate: [guestGuard] },
  { path: "auth/login", component: LoginComponent, canActivate: [guestGuard] },
  { path: "admin/login", component: LoginComponent, canActivate: [guestGuard] },
  { path: "auth/change-password", component: ChangePasswordComponent, canActivate: [userGuard] },

  { path: "tourist/profile", component: ProfileComponent, canActivate: [touristGuard] },

  { path: "owner/profile", component: ProfileComponent, canActivate: [ownerGuard] },

  { path: "admin", component: AdminComponent, canActivate: [adminGuard] },

  { path: "**", redirectTo: "", pathMatch: "full" }
];
