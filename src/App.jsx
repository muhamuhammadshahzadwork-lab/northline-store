
import { useState } from "react";
import {
  ArrowUpRight,
  ShoppingBag,
  Menu,
  X,
  Plus,
  Minus,
  ArrowRight,
} from "lucide-react";

const products = [
  {
    id: 1,
    name: "Essential Oversized Tee",
    category: "ESSENTIALS",
    price: 38,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900",
  },
  {
    id: 2,
    name: "Heavyweight Street Hoodie",
    category: "OUTERWEAR",
    price: 78,
    image:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=900",
  },
  {
    id: 3,
    name: "Everyday Premium Tee",
    category: "ESSENTIALS",
    price: 42,
    image:
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=900",
  },
];

export default function App() {
  const [cart, setCart] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const addToCart = (product) => {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      return found
        ? current.map((item) =>
            item.id === product.id
              ? { ...item, qty: item.qty + 1 }
              : item
          )
        : [...current, { ...product, qty: 1 }];
    });
  };

  const changeQty = (id, amount) => {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + amount } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <main>
      <div className="announcement">
        COLLECTION 001 — THE EVERYDAY SERIES
      </div>

      <header className="navbar">
        <a href="#" className="logo">NØRTHLINE<span>®</span></a>

        <nav className={menuOpen ? "nav-links active" : "nav-links"}>
          <a href="#collection" onClick={() => setMenuOpen(false)}>SHOP</a>
          <a href="#story" onClick={() => setMenuOpen(false)}>OUR STORY</a>
          <a href="#footer" onClick={() => setMenuOpen(false)}>CONTACT</a>
        </nav>

        <div className="nav-actions">
          <button className="cart-button" onClick={() => setCartOpen(true)}>
            <ShoppingBag size={19} />
            BAG ({count})
          </button>
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-image" />
        <div className="hero-content">
          <p className="eyebrow">DESIGNED FOR YOUR DIRECTION</p>
          <h1>NOT MADE<br />TO FOLLOW.</h1>
          <p className="hero-description">
            Elevated essentials for those who move differently.
            Discover a new standard of everyday streetwear.
          </p>
          <a href="#collection" className="primary-button">
            EXPLORE COLLECTION <ArrowUpRight size={18} />
          </a>
        </div>
        <div className="hero-bottom">
          <span>EST. 2026</span>
          <span>01 — 03 / COLLECTION 001</span>
        </div>
      </section>

      <section className="intro" id="story">
        <p className="eyebrow">A DIFFERENT POINT OF VIEW</p>
        <h2>YOUR STYLE.<br />YOUR DIRECTION.</h2>
        <p>
          We believe clothing should feel effortless and look intentional.
          NØRTHLINE brings together modern silhouettes, timeless essentials,
          and a mindset that refuses to follow.
        </p>
      </section>

      <section className="collection" id="collection">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE FIRST EDITION</p>
            <h2>COLLECTION 001</h2>
          </div>
          <span>03 SELECTED PIECES</span>
        </div>

        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-image">
                <img src={product.image} alt={product.name} />
                <button
                  className="quick-add"
                  onClick={() => addToCart(product)}
                  aria-label={`Add ${product.name} to bag`}
                >
                  <Plus size={20} />
                </button>
              </div>
              <div className="product-info">
                <div>
                  <p>{product.category}</p>
                  <h3>{product.name}</h3>
                </div>
                <span>${product.price}</span>
              </div>
              <button className="add-button" onClick={() => addToCart(product)}>
                ADD TO BAG <ArrowUpRight size={16} />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="manifesto">
        <p className="eyebrow">THE NØRTHLINE MINDSET</p>
        <h2>WEAR YOUR<br />OWN DIRECTION.</h2>
        <a href="#collection">DISCOVER THE COLLECTION <ArrowRight size={17} /></a>
      </section>

      <footer id="footer">
        <div className="footer-top">
          <a href="#" className="logo">NØRTHLINE<span>®</span></a>
          <p>NOT MADE TO FOLLOW.</p>
        </div>
        <div className="footer-bottom">
          <span>© 2026 NØRTHLINE. ALL RIGHTS RESERVED.</span>
          <span>WEAR YOUR OWN DIRECTION.</span>
        </div>
      </footer>

      {cartOpen && (
        <div className="cart-overlay" onClick={() => setCartOpen(false)}>
          <aside className="cart-panel" onClick={(e) => e.stopPropagation()}>
            <div className="cart-heading">
              <h2>YOUR BAG ({count})</h2>
              <button onClick={() => setCartOpen(false)} aria-label="Close cart">
                <X />
              </button>
            </div>

            {cart.length === 0 ? (
              <p className="empty-cart">Your bag is currently empty.</p>
            ) : (
              <>
                {cart.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <img src={item.image} alt={item.name} />
                    <div className="cart-item-info">
                      <h3>{item.name}</h3>
                      <p>${item.price}</p>
                      <div className="quantity">
                        <button onClick={() => changeQty(item.id, -1)}><Minus size={14} /></button>
                        <span>{item.qty}</span>
                        <button onClick={() => changeQty(item.id, 1)}><Plus size={14} /></button>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="cart-total">
                  <span>SUBTOTAL</span>
                  <strong>${total.toFixed(2)}</strong>
                </div>
                <p className="checkout-note">
                  Checkout will be enabled after payment gateway setup.
                </p>
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
