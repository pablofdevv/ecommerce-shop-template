import { NavLink } from "react-router";
import { useAccountSession } from "../../features/auth/useAccountSession";
import styles from "./AccountMenu.module.css";
import { Icon } from "../Icon";
import {
  LockPasswordIcon,
  Logout01Icon,
  Notification01Icon,
  Package01Icon,
  UserIcon,
} from "@hugeicons/core-free-icons";

export function AccountMenu() {
  const { isSignedIn, user, signOut } = useAccountSession();

  return (
    <aside className={styles.menu} aria-label="Mi cuenta">
      {user && (
        <div className={styles.identity}>
          <span className={styles.avatar} aria-hidden="true">
            {user.name.charAt(0)}
            {user.lastName.charAt(0)}
          </span>
          <div className={styles.user}>
            <strong>
              {user.name} {user.lastName}
            </strong>
            <span>{user.email}</span>
          </div>
        </div>
      )}
      <nav aria-label="Menú de cuenta">
        <ul className={styles.links}>
          <li>
            <button type="button" className={styles.item} disabled>
              <Icon icon={UserIcon} size={22} /> Mi perfil
            </button>
          </li>
          <li>
            <NavLink
              to="/my-orders"
              className={({ isActive }) =>
                isActive ? `${styles.item} ${styles.active}` : styles.item
              }
            >
              <Icon icon={Package01Icon} size={20} /> Mis pedidos
            </NavLink>
          </li>
          <li className={styles.divider}>
            <button type="button" className={styles.item} disabled>
              <Icon icon={LockPasswordIcon} size={20} /> Cambiar contraseña
            </button>
          </li>
          <li>
            <button type="button" className={styles.item} disabled>
              <Icon icon={Notification01Icon} size={20} /> Notificaciones
            </button>
          </li>
          {isSignedIn && (
            <li className={styles.divider}>
              <button type="button" className={styles.item} onClick={signOut}>
                <Icon icon={Logout01Icon} size={20} /> Cerrar sesión
              </button>
            </li>
          )}
        </ul>
      </nav>
    </aside>
  );
}
