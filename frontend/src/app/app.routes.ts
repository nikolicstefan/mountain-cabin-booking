import { Routes } from '@angular/router';
import { adminGuard } from './guards/admin/admin.guard';
import { guestGuard } from './guards/guest/guest.guard';
import { publicUserGuard } from './guards/public-user/public-user.guard';
import { regularUserGuard } from './guards/regular-user/regular-user.guard';
import { userGuard } from './guards/user/user.guard';
import { HomepageComponent } from './components/homepage/homepage.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { LoginComponent } from './components/auth/login/login.component';
import { ChangePasswordComponent } from './components/auth/change-password/change-password.component';
import { ProfileComponent } from './components/content/profile/profile.component';
import { AdminComponent } from './components/content/admin/admin.component';
import { CabinsComponent } from './components/content/cabins/cabins.component';
import { CabinComponent } from './components/content/cabin/cabin.component';
import { ReservationsOwnerComponent } from './components/content/reservations-owner/reservations-owner.component';

export const routes: Routes = [
  { path: "", component: HomepageComponent },

  { path: "register", component: RegisterComponent, canActivate: [guestGuard] },
  { path: "login", component: LoginComponent, canActivate: [guestGuard] },
  { path: "login/admin", component: LoginComponent, canActivate: [guestGuard] },

  { path: "change-password", component: ChangePasswordComponent, canActivate: [userGuard] },
  { path: "profile", component: ProfileComponent, canActivate: [userGuard] },

  { path: "cabins", component: CabinsComponent, canActivate: [publicUserGuard] },
  { path: "cabin/:cabinId", component: CabinComponent, canActivate: [regularUserGuard] },
  { path: "reservations", component: ReservationsOwnerComponent, canActivate: [regularUserGuard] },

  { path: "admin", component: AdminComponent, canActivate: [adminGuard] },

  { path: "**", redirectTo: "", pathMatch: "full" }
];
