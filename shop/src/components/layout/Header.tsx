import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import { useAppSelector } from "../../app/hooks";
import { CartDrawer } from "./CartDrawer";
import { RollingNumber } from "../cult/RollingNumber";
import { selectCartCount } from "../../features/cart/cartSlice";
import { useAccountSession } from "../../features/auth/useAccountSession";
import { SearchBar } from "../../features/catalog/SearchBar";
import styles from "./Header.module.css";
import { Icon } from "../Icon";
import {
  Logout01Icon,
  Package01Icon,
  Search01Icon,
  ShoppingCart01Icon,
  UserCheck01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";

const menu = [
  { label: "Inicio", to: "/" },
  { label: "Sobre nosotros", to: "/about" },
  { label: "Contacto", to: "/contact" },
];

export function Header() {
  const cartCount = useAppSelector(selectCartCount);
  const { isSignedIn, user, signOut } = useAccountSession();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  // A click outside the account box closes the dropdown
  useEffect(() => {
    if (!isAccountOpen) return;
    function closeIfOutside(event: MouseEvent) {
      if (!accountRef.current?.contains(event.target as Node)) {
        setIsAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", closeIfOutside);
    return () => document.removeEventListener("mousedown", closeIfOutside);
  }, [isAccountOpen]);

  return (
    <>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          Ecommerce Shop
        </Link>

        <nav className={styles.menu}>
          {menu.map((item) => (
            <NavLink key={item.label} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.icons}>
          {isSignedIn ? (
            <div className={styles.account} ref={accountRef}>
              <button
                type="button"
                className={styles.accountButton}
                aria-label="Mi cuenta"
                aria-expanded={isAccountOpen}
                onClick={() => setIsAccountOpen(!isAccountOpen)}
              >
                <Icon icon={UserCheck01Icon} size={22} />
                {user && <span className={styles.accountName}>{user.name}</span>}
              </button>
              {isAccountOpen && (
                <div className={styles.dropdown}>
                  {user && (
                    <div className={styles.identity}>
                      <strong>Hola, {user.name}</strong>
                      <span>{user.email}</span>
                    </div>
                  )}
                  <Link
                    to="/my-orders"
                    className={styles.item}
                    onClick={() => setIsAccountOpen(false)}
                  >
                    <Icon icon={Package01Icon} size={20} /> Mis pedidos
                  </Link>
                  <button
                    type="button"
                    className={styles.item}
                    onClick={() => {
                      setIsAccountOpen(false);
                      signOut();
                    }}
                  >
                    <Icon icon={Logout01Icon} size={20} /> Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <NavLink to="/login" aria-label="Iniciar sesión">
              <Icon icon={UserIcon} size={22} />
            </NavLink>
          )}
          <button
            type="button"
            aria-label="Buscar"
            aria-expanded={isSearchOpen}
            className={isSearchOpen ? styles.searchActive : undefined}
            onClick={() => setIsSearchOpen(!isSearchOpen)}
          >
            <Icon icon={Search01Icon} size={22} />
          </button>
          <Link
            to="/cart"
            aria-label="Carrito"
            className={styles.cart}
            onClick={(event) => {
              // Open the side panel; with a modified click (new tab) the link keeps working
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
              event.preventDefault();
              setIsCartOpen(true);
            }}
          >
            <Icon icon={ShoppingCart01Icon} size={22} />
            {cartCount > 0 && (
              <span className={styles.badge}>
                <RollingNumber value={cartCount} />
              </span>
            )}
          </Link>
        </div>
      </header>
      <CartDrawer open={isCartOpen} onOpenChange={setIsCartOpen} />
      {isSearchOpen && <SearchBar onClose={() => setIsSearchOpen(false)} />}
    </>
  );
}
