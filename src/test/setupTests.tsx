// src/test/setupTests.tsx
import React from "react";
import "@testing-library/jest-dom";
import "whatwg-fetch";
import { server } from "./server";
import { vi, beforeAll, afterAll, afterEach } from "vitest";

// Arranca/parar MSW para integración
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// Mock Stripe en unit/integration (evitar llamadas reales)
vi.mock("@stripe/react-stripe-js", () => ({
  useStripe: () => ({
    confirmPayment: vi.fn().mockResolvedValue({
      paymentIntent: { status: "succeeded" },
    }),
  }),
  useElements: () => ({ getElement: () => ({}) }),
  Elements: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="elements">{children}</div>
  ),
  CardElement: () => <div data-testid="card-element" />,
}));
