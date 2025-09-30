import { http, HttpResponse } from 'msw';
import { productHandlers } from './products';
import { authHandlers } from './auth';
import { orderHandlers } from './orders';

export const handlers = [
  ...productHandlers,
  ...authHandlers,
  ...orderHandlers,
  // fallback de salud
  http.get('/api/health', () => HttpResponse.json({ ok: true }))
];
