import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { CurrentUser } from '../../../../../../shared/types/current-user';
import { AuthService } from '../../../services/auth/auth.service';
import { RouterModule } from '@angular/router';
import { UserService } from '../../../services/user/user.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [ CommonModule, RouterModule ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit {

  currentUser$: Observable<CurrentUser | null> = new Observable<CurrentUser | null>()

  constructor(private authService: AuthService) { }

  ngOnInit(): void {
    this.currentUser$ = this.authService.currentUser$
  }

}
