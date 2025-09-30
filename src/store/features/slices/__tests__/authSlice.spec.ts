import { describe, it, expect } from 'vitest';
import authReducer, {
  authStart,
  loginSuccess,
  authFailure,
  logout,
  updateUserName,
  refreshTokens,
  type AuthState,
  type User,
} from '@/store/features/slices/authSlice';

const initial: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  loading: false,
};

const makeUser = (overrides: Partial<User> = {}): User => ({
  id: 'u1',
  email: 'user@nox.test',
  name: 'Mauricio',
  role: 'USER',
  ...overrides,
});

describe('authSlice', () => {
  it('authStart pone loading=true', () => {
    const s1 = authReducer(initial, authStart());
    expect(s1.loading).toBe(true);
  });

  it('loginSuccess setea user/tokens y isAuthenticated=true y apaga loading', () => {
    const payload = {
      user: makeUser({ role: 'ADMIN' }),
      accessToken: 'acc_123',
      refreshToken: 'ref_123',
    };
    const s1 = authReducer({ ...initial, loading: true }, loginSuccess(payload));
    expect(s1.isAuthenticated).toBe(true);
    expect(s1.loading).toBe(false);
    expect(s1.user?.role).toBe('ADMIN');
    expect(s1.accessToken).toBe('acc_123');
    expect(s1.refreshToken).toBe('ref_123');
  });

  it('authFailure apaga loading', () => {
    const s1 = authReducer({ ...initial, loading: true }, authFailure());
    expect(s1.loading).toBe(false);
  });

  it('logout limpia sesión completa', () => {
    const logged: AuthState = {
      user: makeUser(),
      accessToken: 'a',
      refreshToken: 'r',
      isAuthenticated: true,
      loading: false,
    };
    const s1 = authReducer(logged, logout());
    expect(s1.isAuthenticated).toBe(false);
    expect(s1.user).toBeNull();
    expect(s1.accessToken).toBeNull();
    expect(s1.refreshToken).toBeNull();
    expect(s1.loading).toBe(false);
  });

  it('updateUserName cambia el nombre cuando hay user', () => {
    const logged: AuthState = {
      ...initial,
      user: makeUser({ name: 'Old' }),
      isAuthenticated: true,
    };
    const s1 = authReducer(logged, updateUserName('NewName'));
    expect(s1.user?.name).toBe('NewName');
  });

  it('refreshTokens actualiza ambos tokens', () => {
    const logged: AuthState = {
      ...initial,
      user: makeUser(),
      isAuthenticated: true,
      accessToken: 'oldA',
      refreshToken: 'oldR',
    };
    const s1 = authReducer(
      logged,
      refreshTokens({ accessToken: 'newA', refreshToken: 'newR' })
    );
    expect(s1.accessToken).toBe('newA');
    expect(s1.refreshToken).toBe('newR');
  });
});
