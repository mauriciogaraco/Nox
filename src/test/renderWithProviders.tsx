import React from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { setupStore, TestStore } from "@/store/store";

type Options = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  preloadedState?: any;
  store?: TestStore;
  route?: string;
};

export function renderWithProviders(
  ui: React.ReactElement,
  {
    preloadedState,
    store = setupStore(preloadedState),
    route = "/",
  }: Options = {}
) {
  window.history.pushState({}, "Test page", route);

  const utils = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </Provider>
  );

  return { store, ...utils };
}
