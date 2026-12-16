
import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";
import Admin from "./Admin";
import {
  ArrowDownRight, ArrowLeft, ArrowRight, Check, Instagram,
  Menu, Minus, Plus, ShoppingBag, Trash2, X, Truck,
  ShieldCheck, RefreshCw
} from "lucide-react";

const money = (price) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP"
  }).format(Number(price || 0));

function normalizeProduct(p) {
  return {
    ...p,
    id: p.id,
    name: p.name || "NORTHLINE Product",
    category: p.category || "T-Shirts",
    price: Number(p.price || 0),
    colour: p.colour || "Black",
    tag: p.tag || "",
    image: p.image_url || "",
    description: p.description || "",
    sizes: Array.isArray(p.sizes) ? p.sizes : ["XS", "S", "M", "L", "XL"],
    stock: Number(p.stock || 0)
  };
}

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
        <button
          className="icon-button mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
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

function ArrowUpRight() {
  return <ArrowDownRight size={15} />;
}

function ProductCard({ product, onClick }) {
  return (
    <article className="product-card">
      <button className="product-image" onClick={onClick}>
        <img
          src={product.image}
          alt={`${product.name} in ${product.colour}`}
          loading="lazy"
        />
        {product.tag && <span className="product-tag">{product.tag}</span>}
        <span className="quick-view">
          VIEW PRODUCT <ArrowUpRight />
        </span>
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

function App() {
  const [page, setPage] = useState("home");
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productError, setProductError] = useState("");

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("M");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [notice, setNotice] = useState("");

  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    address: ""
  });

  const [ordering, setOrdering] = useState(false);

  const categories = [
    "All", "T-Shirts", "Hoodies", "Sweatshirts", "Outerwear", "Accessories"
  ];

  // Direct /admin route
  const isAdmin = window.location.pathname.replace(/\/+$/, "") === "/admin";

  useEffect(() => {
    if (isAdmin) {
      document.title = "Admin Dashboard | NORTHLINE";
    }
  }, [isAdmin]);

  // Load published products from Supabase
  async function loadProducts() {
    setProductsLoading(true);
    setProductError("");

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      setProductError(error.message);
      setProducts([]);
    } else {
      setProducts((data || []).map(normalizeProduct));
    }

    setProductsLoading(false);
  }

  useEffect(() => {
    if (isAdmin) return;

    loadProducts();

    const channel = supabase
      .channel("northline-public-products")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "products"
        },
        () => loadProducts()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isAdmin]);

  // Restore cart
  useEffect(() => {
    try {
      const saved = localStorage.getItem("northline-cart");
      if (saved) setCart(JSON.parse(saved));
    } catch {
      setCart([]);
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
      list = list.filter(p =>
        ["NEW", "NEW ARRIVAL"].includes((p.tag || "").toUpperCase())
      );
    }

    if (category !== "All" && page !== "new") {
      list = list.filter(p => p.category === category);
    }

    if (sort === "low") list.sort((a, b) => a.price - b.price);
    if (sort === "high") list.sort((a, b) => b.price - a.price);

    return list;
  }, [products, page, category, sort]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  function addToCart(product, size) {
    if (!size) {
      setNotice("Please select a size first.");
      return;
    }

    if (product.stock <= 0) {
      setNotice("This product is currently out of stock.");
      return;
    }

    const alreadyInCart = cart
      .filter(item => item.id === product.id)
      .reduce((sum, item) => sum + item.quantity, 0);

    if (alreadyInCart >= product.stock) {
      setNotice("Sorry, available stock limit reached.");
      return;
    }

    setCart(current => {
      const existing = current.find(
        item => item.id === product.id && item.size === size
      );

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
    setCart(current =>
      current.filter(item => !(item.id === id && item.size === size))
    );
  }

  function openProduct(product) {
    setSelectedProduct(product);
    setSelectedSize(product.sizes[0] || "M");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Save order in Supabase
  async function checkout(e) {
    e.preventDefault();

    if (!cart.length) return;

    if (!customer.name.trim() || !customer.email.trim() ||
        !customer.phone.trim() || !customer.address.trim()) {
      setNotice("Please complete all customer details.");
      return;
    }

    setOrdering(true);
    setNotice("");

    try {
      // Verify current products and available stock
      const ids = [...new Set(cart.map(item => item.id))];

      const { data: currentProducts, error: productError } = await supabase
        .from("products")
        .select("id,name,price,stock,is_active")
        .in("id", ids);

      if (productError) throw productError;

      for (const item of cart) {
        const current = currentProducts.find(p => p.id === item.id);

        if (!current || !current.is_active) {
          throw new Error(`${item.name} is no longer available.`);
        }

        const totalRequested = cart
          .filter(c => c.id === item.id)
          .reduce((sum, c) => sum + c.quantity, 0);

        if (Number(current.stock) < totalRequested) {
          throw new Error(`${item.name} does not have enough stock.`);
        }
      }

      const verifiedItems = cart.map(item => {
        const current = currentProducts.find(p => p.id === item.id);

        return {
          product_id: current.id,
          name: current.name,
          price: Number(current.price),
          size: item.size,
          quantity: item.quantity
        };
      });

      const verifiedTotal = verifiedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      const { error } = await supabase.from("orders").insert({
        customer_name: customer.name.trim(),
        customer_email: customer.email.trim(),
        customer_phone: customer.phone.trim(),
        shipping_address: customer.address.trim(),
        items: verifiedItems,
        total: verifiedTotal,
        status: "pending"
      });

      if (error) throw error;

      setCart([]);
      setCustomer({ name: "", email: "", phone: "", address: "" });
      setCartOpen(false);
      setNotice("Your order request has been received. Thank you!");
    } catch (err) {
      setNotice(err.message || "Unable to place order. Please try again.");
    } finally {
      setOrdering(false);
    }
  }

  function goTo(value) {
    setSelectedProduct(null);
    setPage(value);
    setCategory("All");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const productGrid = (list) => {
    if (productsLoading) {
      return <p className="result-count">LOADING COLLECTION...</p>;
    }

    if (productError) {
      return (
        <p className="result-count">
          Unable to load products. Please refresh the page.
        </p>
      );
    }

    if (!list.length) {
      return <p className="result-count">NO PRODUCTS AVAILABLE YET.</p>;
    }

    return (
      <div className="product-grid">
        {list.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onClick={() => openProduct(product)}
          />
        ))}
      </div>
    );
  };

  // Render admin separately
  if (isAdmin) return <Admin />;

  return (
    <>
      <Header
        page={page}
        setPage={goTo}
        cartCount={cartCount}
        setCartOpen={setCartOpen}
      />

      <main>
        {selectedProduct ? (
          <section className="product-detail page-wrap">
            <button
              className="back-link"
              onClick={() => setSelectedProduct(null)}
            >
              <ArrowLeft size={16} /> BACK TO SHOP
            </button>

            <div className="detail-grid">
              <div className="detail-image">
                <img src={selectedProduct.image} alt={selectedProduct.name} />
              </div>

              <div className="detail-content">
                <p className="eyebrow">
                  NORTHLINE® / {selectedProduct.category}
                </p>

                <h1>{selectedProduct.name}</h1>
                <p className="detail-price">{money(selectedProduct.price)} GBP</p>
                <p className="detail-description">{selectedProduct.description}</p>

                <p className="field-label">
                  COLOUR — {selectedProduct.colour}
                </p>

                <p className="field-label">SELECT SIZE</p>
                <div className="size-options">
                  {selectedProduct.sizes.map(size => (
                    <button
                      key={size}
                      className={selectedSize === size ? "size active" : "size"}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                <p className="small-note">
                  {selectedProduct.stock > 0
                    ? `${selectedProduct.stock} units available`
                    : "Currently out of stock"}
                </p>

                <button
                  className="primary-button full-button"
                  disabled={selectedProduct.stock <= 0}
                  onClick={() => addToCart(selectedProduct, selectedSize)}
                >
                  ADD TO BAG — {money(selectedProduct.price)}
                </button>

                <div className="detail-benefits">
                  <p><Truck size={18} /> UK delivery details confirmed at checkout</p>
                  <p><ShieldCheck size={18} /> Order request securely recorded</p>
                  <p><RefreshCw size={18} /> See our returns policy before ordering</p>
                </div>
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
                <p>
                  Modern essentials. Elevated streetwear.<br />
                  A different perspective on everyday dressing.
                </p>
                <button className="hero-button" onClick={() => goTo("shop")}>
                  EXPLORE COLLECTION <ArrowRight size={17} />
                </button>
              </div>

              <span className="hero-index">01 — COLLECTION</span>
              <span className="hero-bottom">NORTHLINE® — EST. FOR EVERYDAY</span>
            </section>

            <section className="intro-section page-wrap">
              <p className="eyebrow">A NEW STANDARD OF EVERYDAY</p>
              <h2>LESS NOISE.<br />MORE <span>INTENTION.</span></h2>
              <div className="intro-bottom">
                <p>
                  We believe everyday clothing should feel considered.
                  Clean forms, versatile pieces and timeless design —
                  made to move with you.
                </p>
                <button className="text-link" onClick={() => goTo("story")}>
                  DISCOVER OUR STORY <ArrowUpRight />
                </button>
              </div>
            </section>

            <section className="collection-section page-wrap">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">CURATED FOR EVERYDAY</p>
                  <h2>THE COLLECTION</h2>
                </div>
                <button className="text-link" onClick={() => goTo("shop")}>
                  VIEW ALL <ArrowRight />
                </button>
              </div>
              {productGrid(products.slice(0, 4))}
            </section>

            <section className="statement-section">
              <p>THE ART OF</p>
              <h2>EVERYDAY<br /><span>UNIFORM.</span></h2>
              <button className="outline-button" onClick={() => goTo("shop")}>
                SHOP THE COLLECTION <ArrowRight size={16} />
              </button>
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

              <select
                aria-label="Sort products"
                value={sort}
                onChange={e => setSort(e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
            </div>

            <p className="result-count">
              {visibleProducts.length} PRODUCTS
            </p>
            {productGrid(visibleProducts)}
          </section>
        ) : page === "story" ? (
          <section className="content-page page-wrap">
            <p className="eyebrow">THE NORTHLINE PERSPECTIVE</p>
            <h1>OUR STORY.</h1>
            <img
              className="story-image"
              src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1600"
              alt="Streetwear fashion editorial"
            />
            <h2>EVERYDAY, RECONSIDERED.</h2>
            <p>
              NORTHLINE is built around a simple idea: everyday clothing can
              be more considered. We bring together clean silhouettes,
              modern streetwear influences and versatile essentials.
            </p>
            <p>
              Our direction is simple. Less noise, more intention.
              We are building a brand for people who choose their own direction.
            </p>
            <button className="primary-button" onClick={() => goTo("shop")}>
              EXPLORE THE COLLECTION <ArrowRight size={16} />
            </button>
          </section>
        ) : page === "shipping" ? (
          <section className="content-page page-wrap">
            <p className="eyebrow">CUSTOMER INFORMATION</p>
            <h1>SHIPPING & RETURNS.</h1>
            <h2>DELIVERY</h2>
            <p>
              Delivery destinations, costs and estimated delivery times
              must be confirmed before an order is placed.
            </p>
            <h2>RETURNS</h2>
            <p>
              Return eligibility, time limits and procedures will be confirmed
              in our final returns policy. Please contact us before sending
              an item back.
            </p>
            <h2>ORDER SUPPORT</h2>
            <p>For order enquiries, use the contact details provided by NORTHLINE.</p>
          </section>
        ) : page === "contact" ? (
          <section className="content-page page-wrap">
            <p className="eyebrow">WE'RE HERE TO HELP</p>
            <h1>CONTACT.</h1>
            <p>Questions about products, sizing or orders? Get in touch with our team.</p>
            <a className="primary-button contact-link" href="mailto:hello@northlinewear.bond">
              EMAIL NORTHLINE <ArrowRight size={16} />
            </a>
          </section>
        ) : (
          <section className="content-page page-wrap">
            <p className="eyebrow">LEGAL INFORMATION</p>
            <h1>PRIVACY POLICY.</h1>
            <p>
              This website may process information you provide when contacting
              us or placing an order. Before launch, replace this placeholder
              with a complete policy that reflects your actual business and
              applicable data protection obligations.
            </p>
          </section>
        )}
      </main>

      <section className="newsletter">
        <p className="eyebrow">STAY IN THE KNOW</p>
        <h2>THE NEXT CHAPTER<br />STARTS HERE.</h2>
        <p>Follow NORTHLINE for collection updates and brand news.</p>
        <a
          href="https://www.instagram.com/"
          target="_blank"
          rel="noreferrer"
          className="newsletter-link"
        >
          FOLLOW ON INSTAGRAM <Instagram size={17} />
        </a>
      </section>

      <Footer setPage={goTo} />

      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
          <aside className="cart-drawer" onClick={e => e.stopPropagation()}>
            <div className="drawer-header">
              <h2>YOUR BAG ({cartCount})</h2>
              <button
                className="icon-button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
              >
                <X />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-cart">
                <ShoppingBag size={38} />
                <h3>YOUR BAG IS EMPTY.</h3>
                <p>Discover your everyday essentials.</p>
                <button
                  className="primary-button"
                  onClick={() => {
                    setCartOpen(false);
                    goTo("shop");
                  }}
                >
                  EXPLORE SHOP
                </button>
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
                          <button
                            onClick={() => updateQuantity(item.id, item.size, -1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={13} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.size, 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                      <button
                        className="remove-item"
                        onClick={() => removeItem(item.id, item.size)}
                        aria-label="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <form className="cart-summary" onSubmit={checkout}>
                  <div>
                    <span>SUBTOTAL</span>
                    <strong>{money(subtotal)}</strong>
                  </div>

                  <p>
                    Enter your details to submit an order request.
                    Payment and delivery will be confirmed separately.
                  </p>

                  <label className="field-label">FULL NAME</label>
                  <input
                    className="checkout-input"
                    required
                    value={customer.name}
                    onChange={e => setCustomer({...customer,name:e.target.value})}
                    placeholder="Your full name"
                  />

                  <label className="field-label">EMAIL ADDRESS</label>
                  <input
                    className="checkout-input"
                    required
                    type="email"
                    value={customer.email}
                    onChange={e => setCustomer({...customer,email:e.target.value})}
                    placeholder="you@example.com"
                  />

                  <label className="field-label">PHONE NUMBER</label>
                  <input
                    className="checkout-input"
                    required
                    value={customer.phone}
                    onChange={e => setCustomer({...customer,phone:e.target.value})}
                    placeholder="Phone number"
                  />

                  <label className="field-label">DELIVERY ADDRESS</label>
                  <textarea
                    className="checkout-input"
                    required
                    value={customer.address}
                    onChange={e => setCustomer({...customer,address:e.target.value})}
                    placeholder="Full delivery address"
                    rows={3}
                  />

                  <button
                    className="primary-button full-button"
                    type="submit"
                    disabled={ordering}
                  >
                    {ordering ? "SUBMITTING..." : "PLACE ORDER REQUEST"}
                    <ArrowRight size={17}/>
                  </button>
                </form>
              </>
            )}
          </aside>
        </div>
      )}

      {notice && (
        <div className="toast" role="status">
          <Check size={16} /> {notice}
          <button onClick={() => setNotice("")} aria-label="Dismiss">
            <X size={15} />
          </button>
        </div>
      )}
    </>
  );
}

export default App;
