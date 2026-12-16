
import React, { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";

const initialForm = {
  name: "",
  description: "",
  price: "",
  category: "T-Shirts",
  stock: "10",
  image_url: "",
};

export default function Admin() {
  const [session, setSession] = useState(null);
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [tab, setTab] = useState("products");
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (active && data.session) {
        await verifyAdmin(data.session);
      } else if (active) {
        setChecking(false);
      }
    };

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        if (active) {
          setSession(newSession);
          if (!newSession) {
            setAuthorized(false);
            setChecking(false);
          }
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function verifyAdmin(currentSession) {
    setChecking(true);
    setError("");

    const { data, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", currentSession.user.id)
      .maybeSingle();

    setSession(currentSession);

    if (adminError || !data) {
      setAuthorized(false);
      setError("This account is not registered as an admin.");
    } else {
      setAuthorized(true);
      await Promise.all([loadProducts(), loadOrders()]);
    }

    setChecking(false);
  }

  async function login(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (loginError) {
      setError(loginError.message);
    } else {
      await verifyAdmin(data.session);
    }

    setLoading(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setAuthorized(false);
  }

  async function loadProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      return;
    }

    setProducts(data || []);
  }

  async function loadOrders() {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      return;
    }

    setOrders(data || []);
  }

  function updateField(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function saveProduct(e) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      let imageUrl = form.image_url;

      if (image) {
        const fileExt = image.name.split(".").pop();
        const filePath = `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("northline-products")
          .upload(filePath, image, { upsert: true });

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from("northline-products")
          .getPublicUrl(filePath);

        imageUrl = data.publicUrl;
      }

      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        stock: Number(form.stock),
        image_url: imageUrl,
        is_active: true,
      };

      if (!productData.name || !productData.price || !imageUrl) {
        throw new Error("Product name, price and image are required.");
      }

      let result;

      if (editingId) {
        result = await supabase
          .from("products")
          .update(productData)
          .eq("id", editingId);
      } else {
        result = await supabase
          .from("products")
          .insert(productData);
      }

      if (result.error) throw result.error;

      setForm(initialForm);
      setImage(null);
      setEditingId(null);
      await loadProducts();
      alert(editingId ? "Product updated!" : "Product published!");
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  }

  function editProduct(product) {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price || ""),
      category: product.category || "T-Shirts",
      stock: String(product.stock ?? 0),
      image_url: product.image_url || "",
    });
    setImage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteProduct(id) {
    if (!window.confirm("Delete this product permanently?")) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      await loadProducts();
    }
  }

  async function toggleProduct(product) {
    const { error } = await supabase
      .from("products")
      .update({ is_active: !product.is_active })
      .eq("id", product.id);

    if (error) setError(error.message);
    else await loadProducts();
  }

  async function updateOrderStatus(id, status) {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", id);

    if (error) {
      setError(error.message);
    } else {
      await loadOrders();
    }
  }

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#f4f2ed",
      color: "#171717",
      fontFamily: "Arial, sans-serif",
      padding: "28px 5%",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 16,
      borderBottom: "1px solid #d8d5cf",
      paddingBottom: 22,
      marginBottom: 28,
    },
    brand: {
      fontSize: 24,
      fontWeight: 900,
      letterSpacing: 3,
    },
    muted: { color: "#777", fontSize: 13 },
    panel: {
      background: "#fff",
      border: "1px solid #e6e3dc",
      borderRadius: 12,
      padding: 22,
      marginBottom: 22,
    },
    input: {
      width: "100%",
      boxSizing: "border-box",
      padding: "13px 14px",
      border: "1px solid #ddd",
      borderRadius: 6,
      background: "#fff",
      color: "#171717",
      marginTop: 7,
      marginBottom: 15,
      fontSize: 14,
    },
    button: {
      background: "#171717",
      color: "#fff",
      border: 0,
      borderRadius: 6,
      padding: "12px 18px",
      cursor: "pointer",
      fontWeight: 700,
    },
    secondary: {
      background: "#e9e6df",
      color: "#171717",
      border: 0,
      borderRadius: 6,
      padding: "10px 14px",
      cursor: "pointer",
      fontWeight: 700,
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
      gap: 16,
    },
  };

  if (checking) {
    return <main style={styles.page}>Loading admin dashboard...</main>;
  }

  if (!session || !authorized) {
    return (
      <main style={{
        ...styles.page,
        display: "grid",
        placeItems: "center",
      }}>
        <form onSubmit={login} style={{ ...styles.panel, width: "min(100%, 390px)" }}>
          <div style={styles.brand}>NORTHLINE.</div>
          <p style={styles.muted}>STORE MANAGEMENT</p>
          <h2>Admin Login</h2>

          {error && <p style={{ color: "#b42318" }}>{error}</p>}

          <label>Email</label>
          <input
            style={styles.input}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            style={styles.input}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button style={{ ...styles.button, width: "100%" }} disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <div style={styles.brand}>NORTHLINE.</div>
          <div style={styles.muted}>STORE ADMINISTRATION</div>
        </div>
        <button style={styles.secondary} onClick={logout}>Sign Out</button>
      </header>

      {error && (
        <div style={{ ...styles.panel, color: "#b42318" }}>{error}</div>
      )}

      <section style={styles.grid}>
        <div style={styles.panel}>
          <div style={styles.muted}>TOTAL PRODUCTS</div>
          <h1>{products.length}</h1>
        </div>
        <div style={styles.panel}>
          <div style={styles.muted}>TOTAL ORDERS</div>
          <h1>{orders.length}</h1>
        </div>
        <div style={styles.panel}>
          <div style={styles.muted}>PENDING ORDERS</div>
          <h1>{orders.filter((o) => o.status === "pending").length}</h1>
        </div>
      </section>

      <nav style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 22 }}>
        <button style={tab === "products" ? styles.button : styles.secondary}
          onClick={() => setTab("products")}>Products</button>
        <button style={tab === "orders" ? styles.button : styles.secondary}
          onClick={() => setTab("orders")}>Customer Orders</button>
      </nav>

      {tab === "products" && (
        <>
          <section style={styles.panel}>
            <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

            <form onSubmit={saveProduct}>
              <label>Product Name</label>
              <input style={styles.input} name="name" value={form.name}
                onChange={updateField} placeholder="Oversized Graphic Tee" required />

              <label>Description</label>
              <textarea style={{ ...styles.input, minHeight: 90 }}
                name="description" value={form.description}
                onChange={updateField} placeholder="Product description..." />

              <div style={styles.grid}>
                <div>
                  <label>Price</label>
                  <input style={styles.input} name="price" type="number"
                    min="1" value={form.price} onChange={updateField} required />
                </div>
                <div>
                  <label>Stock</label>
                  <input style={styles.input} name="stock" type="number"
                    min="0" value={form.stock} onChange={updateField} />
                </div>
                <div>
                  <label>Category</label>
                  <select style={styles.input} name="category"
                    value={form.category} onChange={updateField}>
                    <option>T-Shirts</option>
                    <option>Hoodies</option>
                    <option>Oversized</option>
                    <option>New Arrivals</option>
                  </select>
                </div>
              </div>

              <label>Product Image</label>
              <input style={styles.input} type="file" accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)} />

              {form.image_url && !image && (
                <img src={form.image_url} alt="Current product"
                  style={{ width: 100, height: 120, objectFit: "cover", marginBottom: 15 }} />
              )}

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button style={styles.button} disabled={loading}>
                  {loading ? "Saving..." : editingId ? "Update Product" : "Publish Product"}
                </button>

                {editingId && (
                  <button type="button" style={styles.secondary}
                    onClick={() => {
                      setEditingId(null);
                      setForm(initialForm);
                      setImage(null);
                    }}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>

          <h2>All Products</h2>
          <section style={styles.grid}>
            {products.map((product) => (
              <article key={product.id} style={styles.panel}>
                <img src={product.image_url} alt={product.name}
                  style={{ width: "100%", height: 210, objectFit: "cover", borderRadius: 7 }} />
                <h3>{product.name}</h3>
                <p>Price: {product.price}</p>
                <p>Stock: {product.stock}</p>
                <p style={styles.muted}>
                  {product.is_active ? "Published" : "Hidden"}
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button style={styles.secondary} onClick={() => editProduct(product)}>Edit</button>
                  <button style={styles.secondary} onClick={() => toggleProduct(product)}>
                    {product.is_active ? "Hide" : "Publish"}
                  </button>
                  <button style={{ ...styles.secondary, color: "#b42318" }}
                    onClick={() => deleteProduct(product.id)}>Delete</button>
                </div>
              </article>
            ))}
          </section>
        </>
      )}

      {tab === "orders" && (
        <section style={styles.panel}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
            <h2>Customer Orders</h2>
            <button style={styles.secondary} onClick={loadOrders}>Refresh</button>
          </div>

          {orders.length === 0 && <p style={styles.muted}>No orders yet.</p>}

          {orders.map((order) => (
            <article key={order.id} style={{
              borderTop: "1px solid #e6e3dc",
              padding: "18px 0",
            }}>
              <h3>Order #{String(order.id).slice(0, 8)}</h3>
              <p><b>Customer:</b> {order.customer_name}</p>
              <p><b>Email:</b> {order.customer_email}</p>
              <p><b>Phone:</b> {order.customer_phone}</p>
              <p><b>Address:</b> {order.shipping_address}</p>
              <p><b>Total:</b> {order.total}</p>
              <p><b>Items:</b></p>
              <pre style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                {JSON.stringify(order.items, null, 2)}
              </pre>
              <label>Order Status</label>
              <select style={styles.input}
                value={order.status}
                onChange={(e) => updateOrderStatus(order.id, e.target.value)}>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
