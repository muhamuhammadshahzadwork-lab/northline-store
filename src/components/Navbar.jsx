
import { useState } from "react";
import { Menu, X, ShoppingBag, Search } from "lucide-react";

export default function Navbar({ cartCount = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <button
        className="icon-button mobile-menu"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
        <a href="#shop" onClick={closeMenu}>SHOP</a>
        <a href="#collection" onClick={closeMenu}>COLLECTIONS</a>
        <a href="#story" onClick={closeMenu}>OUR STORY</a>
      </nav>

      <a href="/" className="brand-logo" aria-label="NORTHLINE home">
        NØRTHLINE<span>®</span>
      </a>

      <div className="nav-actions">
        <button className="icon-button search-button" aria-label="Search products">
          <Search size={19} />
        </button>

        <button className="cart-button" aria-label={`Shopping bag, ${cartCount} items`}>
          <ShoppingBag size={19} />
          <span>BAG ({cartCount})</span>
        </button>
      </div>
    </header>
  );
}
