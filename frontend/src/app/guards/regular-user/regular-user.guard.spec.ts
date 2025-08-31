import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { regularUserGuard } from './regular-user.guard';

describe('regularUserGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) => 
      TestBed.runInInjectionContext(() => regularUserGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
