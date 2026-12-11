
import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Instagram,
  Plus
} from "lucide-react";

import Navbar from "./components/Navbar.jsx";

const products = [
  {
    id: 1,
    name: "Essential Heavyweight Hoodie",
    category: "CORE COLLECTION",
    price: 88,
    color: "Washed Black",
    image:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=900&q=85"
  },
  {
    id: 2,
    name: "Relaxed Structure Tee",
    category: "EVERYDAY ESSENTIALS",
    price: 48,
    color: "Bone",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900&q=85"
  },
  {
    id: 3,
    name: "Architectural Oversized Sweatshirt",
    category: "CORE COLLECTION",
    price: 96,
    color: "Stone",
    image:
      "https://images.unsplash.com/photo-1578681994506-b8f463449011?w=900&q=85"
  }
];

function App() {
  const [cartCount, setCartCount] = useState(0);
  const [email, setEmail] = useState("");

  return (
    <div className="site-shell">

      <div className="announcement">
        COMPOSED FOR EVERYDAY. DESIGNED TO LAST.
      </div>

      <Navbar cartCount={cartCount} />

      <main>

        {/* HERO */}

        <section className="hero">
          <img
            className="hero-image"
            src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=2200&q=90"
            alt="NØRTHLINE fashion campaign"
          />

          <div className="hero-overlay" />

          <div className="hero-content">
            <p className="eyebrow">
              NØRTHLINE / COLLECTION 001
            </p>

            <h1>
              WEAR YOUR
              <br />
              OWN DIRECTION.
            </h1>

            <p className="hero-description">
              Elevated essentials. Considered silhouettes.
              <br />
              A new perspective on everyday dressing.
            </p>

            <a href="#shop" className="primary-button">
              EXPLORE THE COLLECTION
              <ArrowUpRight size={17} />
            </a>
          </div>

          <div className="hero-bottom">
            <span>EST. MMXXVI</span>
            <span>INDEPENDENTLY DESIGNED</span>

            <a href="#shop">
              SCROLL TO DISCOVER
              <ArrowDown size={14} />
            </a>
          </div>
        </section>

        {/* BRAND INTRODUCTION */}

        <section className="intro-section" id="story">
          <p className="eyebrow">A DIFFERENT PERSPECTIVE</p>

          <h2>
            LESS, BUT
            <br />
            <span>NEVER ORDINARY.</span>
          </h2>

          <p className="intro-copy">
            We believe in the power of simplicity.
            Thoughtful design, intentional details and
            pieces that become part of your everyday.
          </p>
        </section>

        {/* COLLECTIONS */}

        <section className="collection-section" id="collection">
          <div className="section-heading">
            <div>
              <p className="eyebrow">DISCOVER NØRTHLINE</p>
              <h2>THE COLLECTIONS</h2>
            </div>

            <a href="#shop" className="text-link">
              EXPLORE ALL
              <ArrowUpRight size={16} />
            </a>
          </div>

          <div className="collection-grid">
            <a href="#shop" className="collection-card">
              <img
                src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=1000&q=85"
                alt="Everyday clothing collection"
              />

              <div>
                <span>01 / EVERYDAY</span>
                <h3>ESSENTIALS</h3>
                <ArrowUpRight />
              </div>
            </a>

            <a href="#shop" className="collection-card">
              <img
                src="https://images.unsplash.com/photo-1551028719-00167b16eac5?w=1000&q=85"
                alt="Outerwear collection"
              />

              <div>
                <span>02 / STRUCTURE</span>
                <h3>OUTERWEAR</h3>
                <ArrowUpRight />
              </div>
            </a>
          </div>
        </section>

        {/* FEATURED PRODUCTS */}

        <section className="products-section" id="shop">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE FIRST EDITION</p>
              <h2>SELECTED PIECES</h2>
            </div>

            <span className="product-count">
              03 / FEATURED
            </span>
          </div>

          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image">
                  <img
                    src={product.image}
                    alt={product.name}
                  />

                  <button
                    className="quick-add"
                    onClick={() =>
                      setCartCount((count) => count + 1)
                    }
                    aria-label={`Add ${product.name} to bag`}
                  >
                    <Plus size={19} />
                  </button>
                </div>

                <p className="eyebrow">
                  {product.category}
                </p>

                <h3>{product.name}</h3>

                <p className="product-color">
                  {product.color}
                </p>

                <p className="product-price">
                  ${product.price}.00 USD
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* BRAND STATEMENT */}

        <section className="statement-section">
          <img
            src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1800&q=85"
            alt="NØRTHLINE editorial campaign"
          />

          <div className="statement-content">
            <p className="eyebrow">
              THE NØRTHLINE PHILOSOPHY
            </p>

            <h2>
              MAKE SPACE
              <br />
              FOR YOURSELF.
            </h2>

            <a href="#story" className="outline-button">
              DISCOVER OUR STORY
              <ArrowRight size={16} />
            </a>
          </div>
        </section>

        {/* NEWSLETTER */}

        <section className="newsletter-section" id="newsletter">
          <p className="eyebrow">STAY IN THE KNOW</p>

          <h2>
            THE NEXT CHAPTER
            <br />
            STARTS HERE.
          </h2>

          <p>
            First access to new releases, exclusive drops and more.
          </p>

          <form
            className="newsletter-form"
            onSubmit={(event) => {
              event.preventDefault();

              if (email.trim()) {
                alert(
                  "Newsletter connection will be activated soon."
                );
              }
            }}
          >
            <input
              type="email"
              placeholder="YOUR EMAIL ADDRESS"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
            />

            <button type="submit" aria-label="Subscribe">
              <ArrowRight />
            </button>
          </form>
        </section>

      </main>

      {/* FOOTER */}

      <footer className="footer">
        <a href="#" className="footer-logo">
          NØRTHLINE®
        </a>

        <p>WEAR YOUR OWN DIRECTION.</p>

        <div className="footer-links">
          <a href="#shop">SHOP</a>
          <a href="#story">ABOUT</a>
          <a href="#newsletter">CONTACT</a>

          <a
            href="https://instagram.com/"
            target="_blank"
            rel="noreferrer"
          >
            INSTAGRAM
            <Instagram size={13} />
          </a>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026 NØRTHLINE. ALL RIGHTS RESERVED.
          </span>

          <span>DESIGNED WITH INTENTION.</span>
        </div>
      </footer>

    </div>
  );
}

export default App;
