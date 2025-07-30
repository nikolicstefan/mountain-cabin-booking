import { Routes } from '@angular/router';
import { LoginComponent } from './login/login.component';
import { AdminComponent } from './admin/admin.component';
import { HostComponent } from './host/host.component';
import { GuestComponent } from './guest/guest.component';

export const routes: Routes = [
  { path: "login", component: LoginComponent },
  { path: "login/admin", component: LoginComponent },
  { path: "admin", component: AdminComponent },
  { path: "host", component: HostComponent },
  { path: "guest", component: GuestComponent }
];
