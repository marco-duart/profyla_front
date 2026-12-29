import { type ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";

type AuthValue = Parameters<typeof AuthContext.Provider>[0]["value"];

const base: AuthValue = {
  status: "signedOut",
  user: null,
  me: null,
  companies: [],
  pendingActivation: [],
  currentCompany: null,
  orgProblem: null,
  companyFlow: null,
  banned: null,
  roles: [],
  isCompanyAdmin: false,
  isPlatformAdmin: false,
  portalUrl: "https://conta.maaxis.test",
  login: vi.fn(),
  signup: vi.fn(),
  logout: vi.fn(),
  selectCompany: vi.fn(),
  refresh: vi.fn(),
  retry: vi.fn(),
};

/** Visitante (sem login). */
export const guestAuth = (overrides: Partial<AuthValue> = {}): AuthValue => ({ ...base, ...overrides });

/** Pessoa logada; passe `overrides` para empresa, papéis etc. */
export const signedInAuth = (overrides: Partial<AuthValue> = {}): AuthValue => ({
  ...base,
  status: "signedIn",
  user: {
    id: 1,
    coreUserId: "core-user-1",
    name: "Ana Souza",
    email: "ana@exemplo.com",
    phone: null,
    avatarUrl: null,
    cpf: null,
    banned: false,
  },
  roles: ["candidate"],
  ...overrides,
});

// Renders a page inside a router (at `path`) and an auth context, with a marker page at each
// destination so tests can assert where the user was sent.
export function renderPage(ui: ReactElement, { path = "/", route = path.split("?")[0], auth = guestAuth(), destinations = [] as string[] } = {}) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={route} element={ui} />
          {destinations.map((destination) => (
            <Route key={destination} path={destination} element={<p>Destino: {destination}</p>} />
          ))}
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}
