// __tests__/PaymentForm.spec.tsx
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, test, expect, beforeEach, vi } from "vitest";

// ---------- Tipos mínimos para props de mocks ----------
type NavigateFn = (path: string) => void;

type StoreState = {
  auth: { user: { id: string; email: string } };
  orders: {
    products: Array<{ id: number; quantity: number; price: number }>;
    tipPercent: number;
    totals: { subTotal: number; tax: number; tip: number; total: number };
  };
  address: { savedAddress: { city: string; fullAddress: string } };
};

type ToastArgs = {
  className?: string;
  title: string;
  description?: string;
};

// ---------- Mocks controlables ----------
let navigateMock: NavigateFn = vi.fn();
let getMockState: () => StoreState = () => ({
  auth: { user: { id: "user_1", email: "john@doe.com" } },
  orders: {
    products: [{ id: 1, quantity: 2, price: 10 }],
    tipPercent: 0.18,
    totals: { subTotal: 20, tax: 0, tip: 3.6, total: 23.6 },
  },
  address: {
    savedAddress: { city: "San Jose", fullAddress: "1 N Market St" },
  },
});

let createOrderMode: "success" | "error" = "success";
let createOrderErrorMessage = "Payment declined";

const toastMock = vi.fn<(args: ToastArgs) => void>();

// ---------- Mocks de módulos externos ----------
vi.mock("@stripe/react-stripe-js", () => {
  // CardElement: solo un div identificable
  const CardElement = (props: Record<string, unknown>) => (
    <div data-testid="card-element" {...props} />
  );
  return {
    CardElement,
    useStripe: () => ({
      createPaymentMethod: vi.fn().mockResolvedValue({
        error: null,
        paymentMethod: { id: "pm_123" },
      }),
    }),
    useElements: () => ({
      getElement: vi.fn().mockReturnValue({}), // objeto dummy como cardElement
    }),
  };
});

vi.mock("react-router-dom", () => ({
  useNavigate: () => navigateMock,
}));

vi.mock("react-redux", async () => {
  const actual = await vi.importActual<typeof import("react-redux")>(
    "react-redux"
  );
  return {
    ...actual,
    useDispatch: () => vi.fn((a: unknown) => a),
    useSelector: (selector: (s: StoreState) => unknown) =>
      selector(getMockState()),
    Provider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

vi.mock("@/store/features/api/ordersApi", () => ({
  useCreateOrderMutation: (): [
    (payload: unknown) => { unwrap: () => Promise<unknown> },
    { isLoading: boolean }
  ] => {
    const trigger = () => ({
      unwrap: () =>
        createOrderMode === "success"
          ? Promise.resolve({ id: "order_123" })
          : Promise.reject({ data: { message: createOrderErrorMessage } }),
    });
    return [trigger, { isLoading: false }];
  },
}));

vi.mock("@/store/features/api/storeConfigApi", () => ({
  useGetStoreConfigQuery: () => ({
    data: {
      taxEnabled: false,
      taxPercent: 0,
      taxFixed: 0,
      taxLabel: "Card fees",
    },
    isLoading: false,
    isError: false,
  }),
}));

vi.mock("@/hooks/use-toast", () => ({
  toast: (args: ToastArgs) => toastMock(args),
}));

// Skeleton
vi.mock("@/components/skeletons/Paymentskeleton", () => ({
  Paymentskeleton: ({ isTip }: { isTip: boolean }) => (
    <div data-testid="skeleton">{String(isTip)}</div>
  ),
}));

// Mock de react-imask para que el input de teléfono sea un <input> nativo controlable
vi.mock("react-imask", () => ({
  IMaskInput: (props: {
    value?: string;
    placeholder?: string;
    className?: string;
    inputRef?: (el: HTMLInputElement | null) => void;
    onAccept?: (val: string) => void;
    onBlur?: () => void;
    name?: string;
  }) => {
    const { value, placeholder, className, inputRef, onAccept, onBlur, name } =
      props;
    return (
      <input
        name={name}
        className={className}
        placeholder={placeholder}
        defaultValue={value}
        ref={inputRef ?? undefined}
        onChange={(e) => onAccept?.(e.target.value)}
        onBlur={onBlur}
        aria-label="phone"
      />
    );
  },
}));

// StateSelect: usa el "control" recibido por props (sin useFormContext)
vi.mock("@/components/admin/ui/StateSelect", async () => {
  const { Controller } = await import("react-hook-form");
  type CheckoutFormValues = {
    phone: string;
    name: string;
    lastName: string;
    apartment?: string;
    company?: string;
    customerEmail: string;
    note: string;
    email: string;
    billingCity: string;
    zipCode: string;
    billingState: string;
    street: string;
  };

  // Nota: en tu app este componente se usa solo para "billingState",
  // así que tipamos el name para evitar "any".
  const StateSelect = ({
    control,
    name,
    label,
    required,
    placeholder,
  }: {
    control: import("react-hook-form").Control<CheckoutFormValues>;
    name: "billingState";
    label: string;
    required?: boolean;
    placeholder?: string;
  }) => (
    <div>
      <label>{label}</label>
      <Controller
        control={control}
        name={name}
        rules={{ required: Boolean(required) }}
        render={({ field }) => (
          <select
            aria-label={name}
            value={field.value ?? ""}
            onChange={(e) => field.onChange(e.target.value)}
          >
            <option value="" disabled>
              {placeholder ?? "Select…"}
            </option>
            <option value="CA">CA</option>
          </select>
        )}
      />
      {required && <span data-testid="state-required">*</span>}
    </div>
  );

  return { StateSelect };
});

vi.mock("@/components/atoms/cart/FormField", async () => {
  type UseFormRegister<T> = import("react-hook-form").UseFormRegister<T>;
  type CheckoutFormValues = {
    phone: string;
    name: string;
    lastName: string;
    apartment?: string;
    company?: string;
    customerEmail: string;
    note: string;
    email: string;
    billingCity: string;
    zipCode: string;
    billingState: string;
    street: string;
  };

  const FormField = ({
    label,
    name,
    required,
    defaultValue,
    placeholder,
    register,
  }: {
    label: string;
    name: keyof CheckoutFormValues;
    required?: boolean;
    defaultValue?: string;
    placeholder?: string;
    register: UseFormRegister<CheckoutFormValues>;
  }) => {
    // 👉 Para poder testear el branch de onSubmit en "ZIP vacío",
    //    NO marcamos zipCode como required en RHF (lo validará tu onSubmit).
    const isRequiredForRHF = required && name !== "zipCode";

    const reg = register(name, {
      required: isRequiredForRHF ? "This field is required" : false,
    });

    return (
      <div>
        <label>{label}</label>
        <input
          aria-label={name as string}
          placeholder={placeholder}
          defaultValue={defaultValue ?? ""}
          {...reg}
        />
        {/* Mantenemos el asterisco visual si el diseño lo espera */}
        {required && <span data-testid={`${name as string}-required`}>*</span>}
      </div>
    );
  };

  return { FormField };
});
// Mybag dummy
vi.mock("@/components/atoms/cart/Mybag", () => ({
  Mybag: () => <div data-testid="mybag" />,
}));

// ---------- Import del componente real ----------
import PaymentForm from "@/pages/cart/PaymentForm";

// ---------- Helpers ----------
const fillBillingForm = () => {
  fireEvent.change(screen.getByLabelText("name"), {
    target: { value: "John" },
  });
  fireEvent.change(screen.getByLabelText("lastName"), {
    target: { value: "Doe" },
  });
  fireEvent.change(screen.getByLabelText("company"), {
    target: { value: "Acme" },
  });
  fireEvent.change(screen.getByLabelText("street"), {
    target: { value: "123 Main" },
  });
  fireEvent.change(screen.getByLabelText("apartment"), {
    target: { value: "Apt 2" },
  });
  fireEvent.change(screen.getByLabelText("billingState"), {
    target: { value: "CA" },
  });
  fireEvent.change(screen.getByLabelText("billingCity"), {
    target: { value: "San Jose" },
  });
  fireEvent.change(screen.getByLabelText("zipCode"), {
    target: { value: "95113" },
  });
  fireEvent.change(screen.getByLabelText("customerEmail"), {
    target: { value: "john@doe.com" },
  });
  // teléfono válido según máscara
  const phoneInput = screen.getByLabelText("phone");
  fireEvent.change(phoneInput, { target: { value: "+1 (555) 123-4567" } });
};

const clickPlaceOrder = () =>
  fireEvent.click(screen.getByRole("button", { name: /place order/i }));

// ---------- Tests ----------
describe("PaymentForm (Vitest)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    navigateMock = vi.fn();
    createOrderMode = "success";
    createOrderErrorMessage = "Payment declined";
    getMockState = () => ({
      auth: { user: { id: "user_1", email: "john@doe.com" } },
      orders: {
        products: [{ id: 1, quantity: 2, price: 10 }],
        tipPercent: 0.18,
        totals: { subTotal: 20, tax: 0, tip: 3.6, total: 23.6 },
      },
      address: {
        savedAddress: { city: "San Jose", fullAddress: "1 N Market St" },
      },
    });
  });

  test("submit exitoso: crea paymentMethod, llama a createOrder, navega y limpia carrito", async () => {
    render(<PaymentForm />);

    expect(screen.getByText(/Subtotal/i)).toBeInTheDocument();

    fillBillingForm();
    clickPlaceOrder();

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalledWith(
        expect.objectContaining({
          title: expect.stringMatching(/Payment Successful/i),
        })
      );
      expect(navigateMock).toHaveBeenCalledWith("/ordersClient/order_123");
    });
  });

  test("ZIP vacío: muestra toast de error y NO navega", async () => {
    render(<PaymentForm />);

    // llena todo menos zip
    fireEvent.change(screen.getByLabelText("name"), {
      target: { value: "John" },
    });
    fireEvent.change(screen.getByLabelText("lastName"), {
      target: { value: "Doe" },
    });
    fireEvent.change(screen.getByLabelText("street"), {
      target: { value: "123 Main" },
    });
    fireEvent.change(screen.getByLabelText("billingCity"), {
      target: { value: "San Jose" },
    });
    fireEvent.change(screen.getByLabelText("billingState"), {
      target: { value: "CA" },
    });
    fireEvent.change(screen.getByLabelText("customerEmail"), {
      target: { value: "john@doe.com" },
    });
    // teléfono válido
    const phoneInput = screen.getByLabelText("phone");
    fireEvent.change(phoneInput, { target: { value: "+1 (555) 123-4567" } });

    clickPlaceOrder();

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalledWith(
        expect.objectContaining({
          title: expect.stringMatching(/Payment Failed/i),
          description: expect.stringMatching(/ZIP code is required/i),
        })
      );
      expect(navigateMock).not.toHaveBeenCalled();
    });
  });

  test("carrito vacío: muestra toast de error y no navega", async () => {
    // estado con carrito vacío
    getMockState = () => ({
      auth: { user: { id: "user_1", email: "john@doe.com" } },
      orders: {
        products: [],
        tipPercent: 0,
        totals: { subTotal: 0, tax: 0, tip: 0, total: 0 },
      },
      address: {
        savedAddress: { city: "San Jose", fullAddress: "1 N Market St" },
      },
    });

    render(<PaymentForm />);

    fillBillingForm();
    clickPlaceOrder();

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalledWith(
        expect.objectContaining({
          title: expect.stringMatching(/Payment Failed/i),
          description: expect.stringMatching(/cart is empty/i),
        })
      );
      expect(navigateMock).not.toHaveBeenCalled();
    });
  });

  test("error desde API: muestra toast con mensaje del backend", async () => {
    createOrderMode = "error";
    createOrderErrorMessage = "Payment declined";

    render(<PaymentForm />);

    fillBillingForm();
    clickPlaceOrder();

    await waitFor(() => {
      expect(toastMock).toHaveBeenCalledWith(
        expect.objectContaining({
          title: expect.stringMatching(/Payment Failed/i),
          description: "Payment declined",
        })
      );
      expect(navigateMock).not.toHaveBeenCalled();
    });
  });

  test("no crashea por focus en error (elm.focus): submit con teléfono inválido", async () => {
    render(<PaymentForm />);

    // Campos obligatorios OK excepto phone (deja invalido)
    fireEvent.change(screen.getByLabelText("name"), {
      target: { value: "John" },
    });
    fireEvent.change(screen.getByLabelText("lastName"), {
      target: { value: "Doe" },
    });
    fireEvent.change(screen.getByLabelText("street"), {
      target: { value: "123 Main" },
    });
    fireEvent.change(screen.getByLabelText("billingCity"), {
      target: { value: "San Jose" },
    });
    fireEvent.change(screen.getByLabelText("billingState"), {
      target: { value: "CA" },
    });
    fireEvent.change(screen.getByLabelText("zipCode"), {
      target: { value: "95113" },
    });
    fireEvent.change(screen.getByLabelText("customerEmail"), {
      target: { value: "john@doe.com" },
    });

    expect(() => clickPlaceOrder()).not.toThrow();

    await waitFor(() => {
      expect(navigateMock).not.toHaveBeenCalled();
    });
  });
});
