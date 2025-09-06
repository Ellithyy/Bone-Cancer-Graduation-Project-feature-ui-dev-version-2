import { TestBed } from '@angular/core/testing';

import { RandomForestService } from './random-forest.service';

describe('RandomForestService', () => {
  let service: RandomForestService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RandomForestService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
