import { http, HttpResponse } from 'msw';
interface LoginRequestBody {
  email: string;
  password: string;
}

export const authHandlers = [
  http.post('/api/auth/login', async ({ request }) => {
    const body = await request.json() as LoginRequestBody;
    if (body.email === 'admin@nox.test' && body.password === 'secret') {
      return HttpResponse.json({ token: 'jwt_admin', role: 'admin' });
    }
    return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
  })
];
