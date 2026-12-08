import { Link, NavLink, Outlet } from "react-router-dom";
import { Printer } from "lucide-react";

export function SiteLayout() {
  return (
    <>
      <header className="site-header">
        <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
          <Link to="/" className="brand" aria-label="XeroxMate home">
            <span className="brand-mark"><Printer size={19} strokeWidth={2.5} /></span>
            <span>Xerox<span style={{ color: "#315efb" }}>Mate</span></span>
          </Link>
          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/shops">Find shops</NavLink>
            <NavLink to="/how-it-works">How it works</NavLink>
            <NavLink to="/register-shop">For shop owners</NavLink>
          </nav>
          <div className="header-actions">
            <Link className="btn btn-outline" to="/login">Log in</Link>
            <Link className="btn btn-primary" to="/login">Get started</Link>
          </div>
        </div>
      </header>
      <Outlet />
      <footer className="footer">
        <div className="container footer-inner">
          <Link to="/" className="brand" style={{ fontSize: 17 }}>
            <span className="brand-mark" style={{ width: 30, height: 30, borderRadius: 9 }}><Printer size={16} /></span>
            <span>Xerox<span style={{ color: "#315efb" }}>Mate</span></span>
          </Link>
          <span>Your Prints. Your Time. Your Convenience.</span>
          <span>© {new Date().getFullYear()} XeroxMate. Phase 1 foundation.</span>
        </div>
      </footer>
    </>
  );
}