import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/core/api/httpClient', () => ({ http: { post: vi.fn() } }));

const { http } = await import('@/core/api/httpClient');
const { authService } = await import('./authService');
const { roleName } = await import('@/core/auth/roles');

beforeEach(() => http.post.mockReset());

describe('authService.login', () => {
  it('posts the user ID as a number and maps only the response fields', async () => {
    http.post.mockResolvedValue({
      message: 'Login successful',
      data: { token: 'abc', userId: 1052, userName: 'Mahender', userRole: 'A', mobileNo: 9599309421, password: 'secret', extra: 'x' },
    });

    const result = await authService.login({ userId: '1052', password: 'secret' });

    expect(http.post).toHaveBeenCalledWith('/api/Consumer/Login', { userID: 1052, password: 'secret' });
    expect(result).toEqual({
      token: 'abc',
      message: 'Login successful',
      user: { id: '1052', name: 'Mahender', role: 'A', mobile: '9599309421' },
    });
  });

  it('never keeps the password the API sends back', async () => {
    http.post.mockResolvedValue({ data: { token: 'abc', userId: 1, password: 'secret' } });
    const result = await authService.login({ userId: '1', password: 'secret' });
    expect(JSON.stringify(result)).not.toContain('secret');
  });

  it('leaves missing fields empty instead of inventing values', async () => {
    http.post.mockResolvedValue({ data: { token: 'abc' } });
    const { user } = await authService.login({ userId: '1', password: 'p' });
    expect(user).toEqual({ id: '', name: '', role: '', mobile: '' });
  });

  it('fails with the server message when no token comes back', async () => {
    http.post.mockResolvedValue({ data: {}, message: 'User not found' });
    await expect(authService.login({ userId: '1', password: 'p' })).rejects.toThrow('User not found');
  });

  it('fails with a default message when there is no token and no message', async () => {
    http.post.mockResolvedValue({ data: null });
    await expect(authService.login({ userId: '1', password: 'p' })).rejects.toThrow('Invalid user ID or password');
  });
});

describe('roleName', () => {
  it('shows Admin for code A in any case or spacing', () => {
    expect(roleName('A')).toBe('Admin');
    expect(roleName('a')).toBe('Admin');
    expect(roleName(' A ')).toBe('Admin');
  });

  it('shows unknown codes exactly as the API sent them', () => {
    expect(roleName('B')).toBe('B');
  });

  it('shows nothing when there is no role', () => {
    expect(roleName('')).toBe('');
    expect(roleName(undefined)).toBe('');
    expect(roleName(null)).toBe('');
  });
});
