import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { CurrentUser } from '../../../../../../shared/types/current-user';
import { AuthService } from '../../../services/auth/auth.service';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [ CommonModule, RouterModule ],
  templateUrl: './navigation.component.html',
  styleUrl: './navigation.component.css'
})
export class NavigationComponent {

  currentUser$: Observable<CurrentUser | null> = new Observable<CurrentUser | null>()

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    this.currentUser$ = this.authService.currentUser$
  }

  logout() {
    this.authService.logout().subscribe({
      next: (res) => {
        if (res.success) {
          alert(res.message)
          this.router.navigate([""])
        } else {
          alert(res.message)
        }
      },
      error: (err) => {
        console.error(err)
      }
    })
  }

}
