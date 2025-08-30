import { Routes } from '@angular/router';
import { guestGuard } from './guards/guest/guest.guard';
import { userGuard } from './guards/user/user.guard';
import { adminGuard } from './guards/admin/admin.guard';
import { touristGuard } from './guards/tourist/tourist.guard';
import { ownerGuard } from './guards/owner/owner.guard';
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
  { path: "cabins", component: CabinsComponent, canActivate: [guestGuard] },

  { path: "auth/register", component: RegisterComponent, canActivate: [guestGuard] },
  { path: "auth/login", component: LoginComponent, canActivate: [guestGuard] },
  { path: "admin/login", component: LoginComponent, canActivate: [guestGuard] },
  { path: "auth/change-password", component: ChangePasswordComponent, canActivate: [userGuard] },

  { path: "tourist/profile", component: ProfileComponent, canActivate: [touristGuard] },
  { path: "tourist/cabins", component: CabinsComponent, canActivate: [touristGuard] },
  { path: "tourist/cabin/:cabin-id", component: CabinComponent, canActivate: [touristGuard] },

  { path: "owner/profile", component: ProfileComponent, canActivate: [ownerGuard] },
  { path: "owner/cabins", component: CabinsComponent, canActivate: [ownerGuard] },
  { path: "owner/cabin/:cabin-id", component: CabinComponent, canActivate: [ownerGuard] },
  { path: "owner/reservations", component: ReservationsOwnerComponent, canActivate: [ownerGuard] },

  { path: "admin", component: AdminComponent, canActivate: [adminGuard] },

  { path: "**", redirectTo: "", pathMatch: "full" }
];
