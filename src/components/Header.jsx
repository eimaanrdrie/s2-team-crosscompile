import { NavLink, useNavigate } from "react-router";
import { useCart } from "../hooks/useCart.js";
import { useAuth } from "../hooks/useAuth.js";

function Header() {
  const { count } = useCart();
  const { user, role, profileError, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header className="header">
      <NavLink to="/" className="logo-link">
        <h1 className="logo">CampusEats</h1>
      </NavLink>
      <nav className="nav">
        <NavLink to="/" end>
          Vendors
        </NavLink>
        <NavLink to="/orders">My Orders</NavLink>
        {user && <NavLink to="/surplus">Surplus Food</NavLink>}
        <NavLink to="/settings">Settings</NavLink>
        <NavLink to="/cart" className="cart">
          Cart <span className="badge">{count}</span>
        </NavLink>
        {role === "student" && <NavLink to="/favourites">Favourites</NavLink>}
        {role === "student" && <NavLink to="/become-vendor">Sell food</NavLink>}
        {role === "vendor" && <NavLink to="/dashboard">Dashboard</NavLink>}
        {role === "admin" && <NavLink to="/admin">Admin</NavLink>}
        {user ? (
          <>
            <span className="user-name">
              Hi, {user.displayName || user.email}
              {role ? ` (${role})` : ""}
            </span>
            <button type="button" className="link" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
      </nav>
      {profileError && (
        <p className="field-error" role="alert">
          Could not load your profile: {profileError}
        </p>
      )}
    </header>
  );
}

export default Header;
