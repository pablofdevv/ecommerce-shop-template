/* oxlint-disable react/only-export-components -- mirrors the react-router API: components and hooks together */
// A tiny stand-in for the parts of react-router that this shop uses.
// Astro builds one HTML page per route, so moving between pages is a normal navigation:
// no client-side router is needed. The Astro build maps "react-router" to this file
// (see astro.config.mjs); the unit tests keep using the real react-router.
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type ReactNode,
} from "react";

const base = (import.meta.env.BASE_URL ?? "/").replace(/\/+$/, "");
const STATE_KEY = "nav-state";

const withBase = (to: string) =>
  /^(?:[a-z]+:)?\/\//i.test(to) || !to.startsWith("/") ? to : base + to;
const stripBase = (pathname: string) =>
  base && pathname.startsWith(base) ? pathname.slice(base.length) || "/" : pathname;
const clean = (pathname: string) => (pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname);

// ---- route params: the island gets them from the page, or reads them from the URL ----
const ParamsContext = createContext<Record<string, string>>({});
export function RouteParams({
  params,
  children,
}: {
  params: Record<string, string>;
  children: ReactNode;
}) {
  return <ParamsContext.Provider value={params}>{children}</ParamsContext.Provider>;
}
export const useParams = () => useContext(ParamsContext);

// ---- the element that <Outlet /> renders (used by ProtectedRoute) ----
const OutletContext = createContext<ReactNode>(null);
export function OutletProvider({ element, children }: { element: ReactNode; children: ReactNode }) {
  return <OutletContext.Provider value={element}>{children}</OutletContext.Provider>;
}
export const Outlet = () => <>{useContext(OutletContext)}</>;

// ---- location and search params: they follow the address bar ----
function useUrl() {
  const [url, setUrl] = useState(() => (typeof window === "undefined" ? "" : window.location.href));
  useEffect(() => {
    const update = () => setUrl(window.location.href);
    window.addEventListener("popstate", update);
    window.addEventListener("nav-change", update);
    update();
    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener("nav-change", update);
    };
  }, []);
  return url;
}

export function useLocation() {
  useUrl();
  const loc =
    typeof window === "undefined" ? { pathname: "/", search: "", hash: "" } : window.location;
  let state: unknown = null;
  try {
    state = JSON.parse(sessionStorage.getItem(STATE_KEY) ?? "null");
  } catch {
    state = null;
  }
  return { pathname: clean(stripBase(loc.pathname)), search: loc.search, hash: loc.hash, state };
}

export function useSearchParams(): [URLSearchParams, (next: Record<string, string>) => void] {
  useUrl();
  const search = typeof window === "undefined" ? "" : window.location.search;
  const setSearchParams = useCallback((next: Record<string, string>) => {
    const query = new URLSearchParams(next).toString();
    history.pushState(null, "", window.location.pathname + (query ? `?${query}` : ""));
    window.dispatchEvent(new Event("nav-change"));
  }, []);
  return [new URLSearchParams(search), setSearchParams];
}

// ---- moving between pages ----
type NavigateOptions = { replace?: boolean; state?: unknown };
export function useNavigate() {
  return useCallback((to: string, options: NavigateOptions = {}) => {
    if (options.state !== undefined)
      sessionStorage.setItem(STATE_KEY, JSON.stringify(options.state));
    else sessionStorage.removeItem(STATE_KEY);
    const target = withBase(to);
    // same page, only the query changes (the catalogue search): no reload
    if (clean(window.location.pathname) === clean(target.split("?")[0] ?? "")) {
      history[options.replace ? "replaceState" : "pushState"](null, "", target);
      window.dispatchEvent(new Event("nav-change"));
      return;
    }
    if (options.replace) window.location.replace(target);
    else window.location.assign(target);
  }, []);
}

export function Navigate({
  to,
  replace,
  state,
}: {
  to: string;
  replace?: boolean;
  state?: unknown;
}) {
  const navigate = useNavigate();
  useEffect(() => navigate(to, { replace, state }), [navigate, to, replace, state]);
  return null;
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { to: string };
export function Link({ to, ...props }: LinkProps) {
  return <a href={withBase(to)} {...props} />;
}

// Adds the "active" class when the link points to the current page
export function NavLink({ to, className, ...props }: LinkProps) {
  const { pathname } = useLocation();
  const target = clean(to.split("?")[0] ?? "");
  const active =
    target === "/" ? pathname === "/" : pathname === target || pathname.startsWith(`${target}/`);
  const classes = [typeof className === "string" ? className : "", active ? "active" : ""]
    .filter(Boolean)
    .join(" ");
  return (
    <Link
      to={to}
      className={classes || undefined}
      aria-current={active ? "page" : undefined}
      {...props}
    />
  );
}

// Used by the fallback page to match the dynamic routes (/products/:id ...)
export function matchPath(pattern: string, pathname: string): Record<string, string> | null {
  const a = pattern.split("/").filter(Boolean);
  const b = clean(pathname).split("/").filter(Boolean);
  if (a.length !== b.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < a.length; i++) {
    const part = a[i] as string;
    const value = b[i] as string;
    if (part.startsWith(":")) params[part.slice(1)] = decodeURIComponent(value);
    else if (part !== value) return null;
  }
  return params;
}
