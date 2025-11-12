import { Test, TestingModule } from '@nestjs/testing';
import { EmployeePortalService } from './employee-portal.service';

describe('EmployeePortalService', () => {
  let service: EmployeePortalService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EmployeePortalService],
    }).compile();

    service = module.get<EmployeePortalService>(EmployeePortalService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
