import { hashPassword, verifyPassword } from './password.util';

describe('password.util', () => {
  it('hashes and verifies passwords accurately using scrypt', async () => {
    const hash = await hashPassword('EcoraSecure2026!');
    expect(hash).toContain(':');
    expect(await verifyPassword('EcoraSecure2026!', hash)).toBe(true);
    expect(await verifyPassword('WrongPassword99!', hash)).toBe(false);
  });
});
