
import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight, ArrowLeft, ArrowRight, Check, Instagram, Menu,
  Minus, Plus, ShoppingBag, Trash2, X, Truck, ShieldCheck, RefreshCw
} from "lucide-react";
import Admin from "./Admin";

const WHATSAPP_NUMBER = "";

const initialProducts = [
  {
    id: 1,
    name: "Essential Oversized Tee",
    category: "T-Shirts",
    price: 32,
    colour: "Washed Black",
    tag: "BESTSELLER",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900",
    description: "An everyday essential. Relaxed proportions, considered detailing and a clean silhouette.",
    sizes: ["XS", "S", "M", "L", "XL"]
  },
  {
    id: 2,
    name: "Heavyweight Studio Hoodie",
    category: "Hoodies",
    price: 68,
    colour: "Stone",
    tag: "NEW ARRIVAL",
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=900",
    description: "A heavyweight layer designed for comfort, versatility and everyday wear.",
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: 3,
    name: "Everyday Boxy Tee",
    category: "T-Shirts",
    price: 35,
    colour: "Off White",
    tag: "",
    image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=900",
    description: "A clean boxy fit with understated details. Made to become part of your everyday rotation.",
    sizes: ["XS", "S", "M", "L", "XL"]
  },
  {
    id: 4,
    name: "Essential Sweatshirt",
    category: "Sweatshirts",
    price: 58,
    colour: "Charcoal",
    tag: "LIMITED",
    image: "https://images.unsplash.com/photo-1578681994506-b8f463449011?w=900",
    description: "An understated wardrobe staple with a relaxed fit and timeless finish.",
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: 5,
    name: "Relaxed Utility Jacket",
    category: "Outerwear",
    price: 95,
    colour: "Olive",
    tag: "NEW",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=900",
    description: "A versatile outer layer with a relaxed silhouette for transitional dressing.",
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: 6,
    name: "Northline Graphic Tee",
    category: "T-Shirts",
    price: 38,
    colour: "Vintage Grey",
    tag: "",
    image: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=900",
    description: "A graphic-led everyday piece with a relaxed streetwear silhouette.",
    sizes: ["XS", "S", "M", "L", "XL"]
  }
];

const money = (price) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP"
  }).format(price);

function Header({ page, setPage, cartCount, setCartOpen }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = (value) => {
    setPage(value);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="announcement">
        CONSIDERED DESIGN. EVERYDAY ESSENTIALS. <span>— NORTHLINE®</span>
      </div>

      <header className="header">
        <button className="icon-button mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className="desktop-nav">
          <button onClick={() => navigate("shop")}>SHOP ALL</button>
          <button onClick={() => navigate("new")}>NEW ARRIVALS</button>
          <button onClick={() => navigate("story")}>OUR STORY</button>
        </nav>

        <button className="wordmark" onClick={() => navigate("home")}>
          NORTHLINE<span>®</span>
        </button>

        <div className="header-actions">
          <button className="cart-button" onClick={() => setCartOpen(true)}>
            BAG <span>({cartCount})</span>
            <ShoppingBag size={17} />
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className="mobile-nav">
          <button onClick={() => navigate("shop")}>SHOP ALL</button>
          <button onClick={() => navigate("new")}>NEW ARRIVALS</button>
          <button onClick={() => navigate("story")}>OUR STORY</button>
          <button onClick={() => navigate("contact")}>CONTACT</button>
        </nav>
      )}
    </>
  );
}

function ProductCard({ product, onClick }) {
  return (
    <article className="product-card">
      <button className="product-image" onClick={onClick}>
        <img src={product.image} alt={`${product.name} in ${product.colour}`} loading="lazy" />
        {product.tag && <span className="product-tag">{product.tag}</span>}
        <span className="quick-view">VIEW PRODUCT <ArrowUpRight /></span>
      </button>

      <div className="product-info">
        <div>
          <h3>{product.name}</h3>
          <p>{product.colour} · {product.category}</p>
        </div>
        <strong>{money(product.price)}</strong>
      </div>
    </article>
  );
}

function ArrowUpRight() {
  return <ArrowDownRight size={15} />;
}

function Footer({ setPage }) {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div>
          <div className="footer-logo">NORTHLINE®</div>
          <p>Modern essentials.<br />Made for everyday movement.</p>
        </div>

        <div className="footer-links">
          <div>
            <h4>EXPLORE</h4>
            <button onClick={() => setPage("shop")}>Shop all</button>
            <button onClick={() => setPage("new")}>New arrivals</button>
            <button onClick={() => setPage("story")}>Our story</button>
          </div>
          <div>
            <h4>INFORMATION</h4>
            <button onClick={() => setPage("shipping")}>Shipping & Returns</button>
            <button onClick={() => setPage("contact")}>Contact</button>
            <button onClick={() => setPage("privacy")}>Privacy Policy</button>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} NORTHLINE®. ALL RIGHTS RESERVED.</span>
        <span>DESIGNED WITH INTENTION.</span>
        <span>UNITED KINGDOM · GBP £</span>
      </div>
    </footer>
  );
}

function Storefront() {
  const [page, setPage] = useState("home");
  const [products, setProducts] = useState(initialProducts);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("M");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [notice, setNotice] = useState("");

  const categories = ["All", "T-Shirts", "Hoodies", "Sweatshirts", "Outerwear"];

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  useEffect(() => {
    const saved = localStorage.getItem("northline-cart");
    if (saved) {
      try { setCart(JSON.parse(saved)); } catch { setCart([]); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("northline-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    const titles = {
      home: "NORTHLINE® — Modern Streetwear",
      shop: "Shop All | NORTHLINE®",
      new: "New Arrivals | NORTHLINE®",
      story: "Our Story | NORTHLINE®",
      shipping: "Shipping & Returns | NORTHLINE®",
      contact: "Contact | NORTHLINE®",
      privacy: "Privacy Policy | NORTHLINE®"
    };

    document.title = selectedProduct
      ? `${selectedProduct.name} | NORTHLINE®`
      : titles[page] || "NORTHLINE®";
  }, [page, selectedProduct]);

  const visibleProducts = useMemo(() => {
    let list = [...products];

    if (page === "new") {
      list = list.filter(p => p.tag === "NEW" || p.tag === "NEW ARRIVAL");
    }

    if (category !== "All" && page !== "new") {
      list = list.filter(p => p.category === category);
    }

    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);

    return list;
  }, [products, page, category, sort]);

  function addToCart(product, size) {
    if (!size) {
      setNotice("Please select a size first.");
      return;
    }

    setCart(current => {
      const existing = current.find(item => item.id === product.id && item.size === size);

      if (existing) {
        return current.map(item =>
          item.id === product.id && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...product, size, quantity: 1 }];
    });

    setNotice("Added to your bag.");
    setCartOpen(true);
  }

  function updateQuantity(id, size, amount) {
    setCart(current =>
      current
        .map(item =>
          item.id === id && item.size === size
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  }

  function removeItem(id, size) {
    setCart(current => current.filter(item => !(item.id === id && item.size === size)));
  }

  function openProduct(product) {
    setSelectedProduct(product);
    setSelectedSize(product.sizes?.[0] || "M");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function checkout() {
    if (!cart.length) return;

    if (!WHATSAPP_NUMBER) {
      setNotice("Add your WhatsApp number in App.jsx to activate ordering.");
      return;
    }

    const lines = cart.map(item =>
      `${item.name} | Size: ${item.size} | Qty: ${item.quantity} | ${money(item.price * item.quantity)}`
    ).join("\n");

    const message = `Hello NORTHLINE, I would like to place an order:\n\n${lines}\n\nSubtotal: ${money(subtotal)}\n\nPlease confirm availability, shipping and payment details.`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function goTo(value) {
    setSelectedProduct(null);
    setPage(value);
    setCategory("All");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const productGrid = (list) => (
    <div className="product-grid">
      {list.map(product => (
        <ProductCard key={product.id} product={product} onClick={() => openProduct(product)} />
      ))}
    </div>
  );

  return (
    <>
      <Header page={page} setPage={goTo} cartCount={cartCount} setCartOpen={setCartOpen} />

      <main>
        {selectedProduct ? (
          <section className="product-detail page-wrap">
            <button className="back-link" onClick={() => setSelectedProduct(null)}>
              <ArrowLeft size={16} /> BACK TO SHOP
            </button>

            <div className="detail-grid">
              <div className="detail-image">
                <img src={selectedProduct.image} alt={selectedProduct.name} />
              </div>

              <div className="detail-content">
                <p className="eyebrow">NORTHLINE® / {selectedProduct.category}</p>
                <h1>{selectedProduct.name}</h1>
                <p className="detail-price">{money(selectedProduct.price)} GBP</p>
                <p className="detail-description">{selectedProduct.description}</p>
                <p className="field-label">COLOUR — {selectedProduct.colour}</p>
                <p className="field-label">SELECT SIZE</p>

                <div className="size-options">
                  {(selectedProduct.sizes || ["XS", "S", "M", "L", "XL"]).map(size => (
                    <button
                      key={size}
                      className={selectedSize === size ? "size active" : "size"}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                <button className="primary-button full-button" onClick={() => addToCart(selectedProduct, selectedSize)}>
                  ADD TO BAG — {money(selectedProduct.price)}
                </button>

                <div className="detail-benefits">
                  <p><Truck size={18} /> UK delivery details confirmed at checkout</p>
                  <p><ShieldCheck size={18} /> Secure payment information</p>
                  <p><RefreshCw size={18} /> See our returns policy before ordering</p>
                </div>

                <p className="small-note">Product imagery is illustrative. Please confirm actual product specifications before purchasing.</p>
              </div>
            </div>
          </section>
        ) : page === "home" ? (
          <>
            <section className="hero">
              <img
                className="hero-image"
                src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=2000"
                alt="Modern streetwear editorial fashion collection"
              />
              <div className="hero-overlay"></div>
              <div className="hero-content">
                <p className="hero-kicker">THE NORTHLINE COLLECTION — 001</p>
                <h1>BUILT FOR<br /><span>EVERYDAY.</span></h1>
                <p>Modern essentials. Elevated streetwear.<br />A different perspective on everyday dressing.</p>
                <button className="hero-button" onClick={() => goTo("shop")}>
                  EXPLORE COLLECTION <ArrowRight size={17} />
                </button>
              </div>
              <span className="hero-index">01 — 06 / COLLECTION</span>
              <span className="hero-bottom">NORTHLINE® — EST. FOR EVERYDAY</span>
            </section>

            <section className="intro-section page-wrap">
              <p className="eyebrow">A NEW STANDARD OF EVERYDAY</p>
              <h2>LESS NOISE.<br />MORE <span>INTENTION.</span></h2>
              <div className="intro-bottom">
                <p>We believe everyday clothing should feel considered. Clean forms, versatile pieces and timeless design — made to move with you.</p>
                <button className="text-link" onClick={() => goTo("story")}>DISCOVER OUR STORY <ArrowUpRight /></button>
              </div>
            </section>

            <section className="collection-section page-wrap">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">CURATED FOR EVERYDAY</p>
                  <h2>THE COLLECTION</h2>
                </div>
                <button className="text-link" onClick={() => goTo("shop")}>VIEW ALL <ArrowRight /></button>
              </div>
              {productGrid(products.slice(0, 4))}
            </section>

            <section className="statement-section">
              <p>THE ART OF</p>
              <h2>EVERYDAY<br /><span>UNIFORM.</span></h2>
              <button className="outline-button" onClick={() => goTo("shop")}>SHOP THE COLLECTION <ArrowRight size={16} /></button>
            </section>

            <section className="values-section page-wrap">
              <div className="value-item">
                <span>01</span>
                <h3>CONSIDERED DESIGN</h3>
                <p>Purposeful silhouettes and thoughtful details.</p>
              </div>
              <div className="value-item">
                <span>02</span>
                <h3>EVERYDAY VERSATILITY</h3>
                <p>Pieces designed to work beyond one season.</p>
              </div>
              <div className="value-item">
                <span>03</span>
                <h3>YOUR OWN DIRECTION</h3>
                <p>Personal style, without unnecessary noise.</p>
              </div>
            </section>
          </>
        ) : page === "shop" || page === "new" ? (
          <section className="shop-page page-wrap">
            <div className="shop-heading">
              <p className="eyebrow">NORTHLINE® / COLLECTIONS</p>
              <h1>{page === "new" ? "NEW ARRIVALS" : "SHOP ALL"}</h1>
              <p>Explore the NORTHLINE everyday collection.</p>
            </div>

            <div className="shop-toolbar">
              <div className="category-filters">
                {categories.map(item => (
                  <button
                    key={item}
                    onClick={() => setCategory(item)}
                    className={category === item ? "filter active-filter" : "filter"}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <select aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}>
                <option value="featured">Featured</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
            </div>

            <p className="result-count">{visibleProducts.length} PRODUCTS</p>
            {productGrid(visibleProducts)}
          </section>
        ) : page === "story" ? (
          <section className="content-page page-wrap">
            <p className="eyebrow">THE NORTHLINE PERSPECTIVE</p>
            <h1>OUR STORY.</h1>
            <img className="story-image" src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1600" alt="Streetwear fashion editorial" />
            <h2>EVERYDAY, RECONSIDERED.</h2>
            <p>NORTHLINE is built around a simple idea: everyday clothing can be more considered. We bring together clean silhouettes, modern streetwear influences and versatile essentials.</p>
            <p>Our direction is simple. Less noise, more intention. We are building a brand for people who choose their own direction.</p>
            <button className="primary-button" onClick={() => goTo("shop")}>EXPLORE THE COLLECTION <ArrowRight size={16} /></button>
          </section>
        ) : page === "shipping" ? (
          <section className="content-page page-wrap">
            <p className="eyebrow">CUSTOMER INFORMATION</p>
            <h1>SHIPPING & RETURNS.</h1>
            <h2>DELIVERY</h2>
            <p>Delivery destinations, costs and estimated delivery times must be confirmed before an order is placed. Please contact NORTHLINE for current UK shipping information.</p>
            <h2>RETURNS</h2>
            <p>Return eligibility, time limits and procedures will be confirmed in our final returns policy. Please contact us before sending an item back.</p>
            <h2>ORDER SUPPORT</h2>
            <p>For order enquiries, use the contact details provided by NORTHLINE.</p>
          </section>
        ) : page === "contact" ? (
          <section className="content-page page-wrap">
            <p className="eyebrow">WE'RE HERE TO HELP</p>
            <h1>CONTACT.</h1>
            <p>Questions about products, sizing or orders? Get in touch with our team.</p>
            <a className="primary-button contact-link" href="mailto:hello@northlinewear.bond">EMAIL NORTHLINE <ArrowRight size={16} /></a>
            <p className="small-note">Replace this email with your actual customer support email before launch.</p>
          </section>
        ) : (
          <section className="content-page page-wrap">
            <p className="eyebrow">LEGAL INFORMATION</p>
            <h1>PRIVACY POLICY.</h1>
            <p>This website may process information you provide when contacting us or placing an order. The final privacy policy must identify the actual business operator, data collected, purposes, retention periods and applicable rights.</p>
            <p>Before launch, replace this placeholder with a complete policy that reflects your actual business and UK data protection obligations.</p>
          </section>
        )}
      </main>

      <section className="newsletter">
        <p className="eyebrow">STAY IN THE KNOW</p>
        <h2>THE NEXT CHAPTER<br />STARTS HERE.</h2>
        <p>Follow NORTHLINE for collection updates and brand news.</p>
        <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="newsletter-link">
          FOLLOW ON INSTAGRAM <Instagram size={17} />
        </a>
      </section>

      <Footer setPage={goTo} />

      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
          <aside className="cart-drawer" onClick={e => e.stopPropagation()}>
            <div className="drawer-header">
              <h2>YOUR BAG ({cartCount})</h2>
              <button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Close bag"><X /></button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-cart">
                <ShoppingBag size={38} />
                <h3>YOUR BAG IS EMPTY.</h3>
                <p>Discover your everyday essentials.</p>
                <button className="primary-button" onClick={() => { setCartOpen(false); goTo("shop"); }}>EXPLORE SHOP</button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map(item => (
                    <div className="cart-item" key={`${item.id}-${item.size}`}>
                      <img src={item.image} alt={item.name} />
                      <div className="cart-item-info">
                        <h3>{item.name}</h3>
                        <p>{item.colour} / SIZE {item.size}</p>
                        <strong>{money(item.price)}</strong>
                        <div className="quantity-control">
                          <button onClick={() => updateQuantity(item.id, item.size, -1)} aria-label="Decrease quantity"><Minus size={13} /></button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.size, 1)} aria-label="Increase quantity"><Plus size={13} /></button>
                        </div>
                      </div>
                      <button className="remove-item" onClick={() => removeItem(item.id, item.size)} aria-label="Remove item"><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div><span>SUBTOTAL</span><strong>{money(subtotal)}</strong></div>
                  <p>Shipping and final payment details will be confirmed before your order is accepted.</p>
                  <button className="primary-button full-button" onClick={checkout}>ORDER VIA WHATSAPP <ArrowRight size={17} /></button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {notice && (
        <div className="toast" role="status">
          <Check size={16} /> {notice}
          <button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15} /></button>
        </div>
      )}
    </>
  );
}

function App() {
  const path = window.location.pathname.replace(/\/+$/, "");

  if (path === "/admin") {
    return <Admin />;
  }

  return <Storefront />;
}

export default App;
