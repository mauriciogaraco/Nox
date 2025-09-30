import { http, HttpResponse } from 'msw';

export const orderHandlers = [
  http.post('/api/orders', async ({ request }) => {
    const body = await request.json() as { amount: number; currency: string; items: Array<{ productId: string; quantity: number }> };
    return HttpResponse.json({ id: 'ord_123', status: 'PAID', ...body }, { status: 201 });
  })
];
