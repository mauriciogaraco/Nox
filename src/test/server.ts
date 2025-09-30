import { setupServer } from 'msw/node';
import { handlers } from './handlers/_all';

export const server = setupServer(...handlers);