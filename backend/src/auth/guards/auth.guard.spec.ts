import { Reflector } from '@nestjs/core';
import { AuthGuard } from './auth.guard';

describe('AuthGuard', () => {
  it('should be defined', () => {
    const reflector = new Reflector()
    expect(new AuthGuard(reflector)).toBeDefined();
  });
});
