import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { publicUserGuard } from './public-user.guard';

describe('publicUserGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => publicUserGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
