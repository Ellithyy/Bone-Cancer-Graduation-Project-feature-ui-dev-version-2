import { TestBed } from '@angular/core/testing';

import { RecievedDiagnosisService } from './recieved-diagnosis.service';

describe('RecievedDiagnosisService', () => {
  let service: RecievedDiagnosisService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RecievedDiagnosisService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
