import { http, HttpResponse } from 'msw';

export const productHandlers = [
  http.get('/api/products', () => HttpResponse.json([
    { id: 'p1', name: 'Cookie Clásica', price: 499 },
    { id: 'p2', name: 'Helado Vainilla', price: 599 }
  ])),

  http.get('/api/products/p1', () => HttpResponse.json(
    { id: 'p1', name: 'Cookie Clásica', price: 499, variants: [{ id:'v1', name:'Chips' }] }
  )),
];
