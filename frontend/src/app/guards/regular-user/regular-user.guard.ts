import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { combineLatest, filter, map, take } from 'rxjs';
import { AuthService } from '../../services/auth/auth.service';

export const regularUserGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService)
  const router = inject(Router)

  return combineLatest([
    authService.currentUser$,
    authService.isCurrentUserLoaded$
  ]).pipe(
    filter(([currentUser, isCurrentUserLoaded]) => isCurrentUserLoaded),
    take(1),
    map(([currentUser, isCurrentUserLoaded]) => {
      if (currentUser) {
        if (currentUser.type === "owner" || currentUser.type === "tourist") {
          return true
        } else {
          router.navigate(["admin"])
          return false
        }
      } else {
        router.navigate(["login"])
        return false
      }
    })
  )
};
