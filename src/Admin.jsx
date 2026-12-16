
import React, { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import {
  Plus, Package, ShoppingBag, LogOut, Trash2, Edit3,
  Upload, X, RefreshCw, LayoutDashboard
} from "lucide-react";

const initialForm = {
  name: "",
  description: "",
  price: "",
  category: "T-Shirts",
  stock: "10",
  image_url: ""
};

const money = value =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP"
  }).format(Number(value || 0));

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f4f0",
    color: "#171717",
    fontFamily: "Arial, sans-serif"
  },
  header: {
    background: "#111",
    color: "#fff",
    padding: "18px 5%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 15,
    flexWrap: "wrap"
  },
  logo: { fontSize: 23, fontWeight: 900, letterSpacing: 2 },
  button: {
    border: 0,
    padding: "12px 17px",
    background: "#171717",
    color: "#fff",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    fontWeight: 700
  },
  content: { maxWidth: 1200, margin: "auto", padding: "35px 5%" },
  title: { fontSize: 32, margin: "0 0 8px", letterSpacing: -1 },
  muted: { color: "#777", fontSize: 14 },
  tabs: { display: "flex", gap: 10, flexWrap: "wrap", margin: "28px 0" },
  tab: {
    border: "1px solid #ddd",
    background: "#fff",
    padding: "12px 17px",
    cursor: "pointer",
    display: "flex",
    gap: 8,
    alignItems: "center"
  },
  activeTab: { background: "#171717", color: "#fff" },
  card: {
    background: "#fff",
    border: "1px solid #e8e6e0",
    padding: 22,
    marginBottom: 16
  },
  input: {
    width: "100%",
    padding: 13,
    border: "1px solid #ddd",
    background: "#fff",
    boxSizing: "border-box",
    marginTop: 7,
    marginBottom: 15,
    fontSize: 15
  },
  label: { fontSize: 12, fontWeight: 700, letterSpacing: 1 },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))",
    gap: 15
  },
  productImage: {
    width: "100%",
    height: 220,
    objectFit: "cover",
    background: "#eee"
  },
  smallButton: {
    border: "1px solid #ddd",
    background: "#fff",
    padding: "9px 12px",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6
  },
  tableWrap: { overflowX: "auto", background: "#fff" },
  table: { width: "100%", borderCollapse: "collapse", minWidth: 650 },
  cell: {
    textAlign: "left",
    padding: 14,
    borderBottom: "1px solid #eee",
    fontSize: 14
  },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,.65)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: 15,
    zIndex: 1000
  },
  modal: {
    background: "#fff",
    width: "100%",
    maxWidth: 560,
    maxHeight: "90vh",
    overflowY: "auto",
    padding: 25
  }
};

export default function Admin() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let alive = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) setMessage(error.message);
      setSession(data?.session || null);
      setChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
        setAuthorized(false);
      }
    );

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session?.user) verifyAdmin();
    else setAuthorized(false);
  }, [session]);

  async function verifyAdmin() {
    setChecking(true);
    const { data, error } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle();

    if (error) {
      setMessage("Admin verification failed: " + error.message);
      setAuthorized(false);
    } else if (!data) {
      setMessage("This account does not have admin access.");
      setAuthorized(false);
    } else {
      setAuthorized(true);
      await loadData();
    }
    setChecking(false);
  }

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) setMessage(error.message);
    else setSession(data.session);

    setBusy(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setAuthorized(false);
    setProducts([]);
    setOrders([]);
  }

  async function loadData() {
    const [productResult, orderResult] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("orders").select("*").order("created_at", { ascending: false })
    ]);

    if (productResult.error) setMessage(productResult.error.message);
    else setProducts(productResult.data || []);

    if (orderResult.error) setMessage(orderResult.error.message);
    else setOrders(orderResult.data || []);
  }

  function openAdd() {
    setEditingId(null);
    setForm(initialForm);
    setImageFile(null);
    setModalOpen(true);
  }

  function openEdit(product) {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      category: product.category || "T-Shirts",
      stock: String(product.stock ?? 0),
      image_url: product.image_url || ""
    });
    setImageFile(null);
    setModalOpen(true);
  }

  async function uploadImage() {
    if (!imageFile) return form.image_url;

    const extension = imageFile.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("northline-products")
      .upload(filePath, imageFile, {
        cacheControl: "3600",
        upsert: false
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from("northline-products")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function saveProduct(e) {
    e.preventDefault();

    if (!form.name.trim() || !form.price || Number(form.price) < 0) {
      setMessage("Please enter a product name and valid price.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const imageUrl = await uploadImage();

      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        category: form.category,
        stock: Math.max(0, Number(form.stock) || 0),
        image_url: imageUrl,
        is_active: true
      };

      const result = editingId
        ? await supabase.from("products").update(productData).eq("id", editingId)
        : await supabase.from("products").insert(productData);

      if (result.error) throw result.error;

      setMessage(editingId ? "Product updated successfully." : "Product added successfully.");
      setModalOpen(false);
      setForm(initialForm);
      setImageFile(null);
      setEditingId(null);
      await loadData();
    } catch (error) {
      setMessage(error.message || "Could not save product.");
    }

    setBusy(false);
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return;

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (error) setMessage(error.message);
    else {
      setMessage("Product deleted.");
      await loadData();
    }
  }

  async function updateOrderStatus(orderId, status) {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId);

    if (error) setMessage(error.message);
    else {
      setMessage("Order status updated.");
      await loadData();
    }
  }

  if (checking) {
    return (
      <div style={{ ...styles.page, padding: 50, textAlign: "center" }}>
        Loading NORTHLINE admin...
      </div>
    );
  }

  if (!session || !authorized) {
    return (
      <div style={{
        ...styles.page,
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 20
      }}>
        <form onSubmit={login} style={{ ...styles.card, width: "100%", maxWidth: 400 }}>
          <div style={styles.logo}>NORTHLINE®</div>
          <p style={styles.muted}>PRIVATE ADMINISTRATION</p>
          <h1 style={styles.title}>Admin Login</h1>

          <label style={styles.label}>EMAIL ADDRESS</label>
          <input
            style={styles.input}
            type="email"
            autoComplete="username"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <label style={styles.label}>PASSWORD</label>
          <input
            style={styles.input}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          {message && <p role="alert" style={{ color: "#b42318" }}>{message}</p>}

          <button style={{ ...styles.button, width: "100%", justifyContent: "center" }} disabled={busy}>
            {busy ? "PLEASE WAIT..." : "SIGN IN"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.logo}>NORTHLINE® <span style={{ fontSize: 11, color: "#aaa" }}>ADMIN</span></div>
        <button style={{ ...styles.button, background: "#292929" }} onClick={logout}>
          <LogOut size={16} /> LOG OUT
        </button>
      </header>

      <main style={styles.content}>
        <p style={styles.muted}>STORE MANAGEMENT</p>
        <h1 style={styles.title}>Dashboard.</h1>
        <p style={styles.muted}>Manage your products and customer orders.</p>

        <div style={styles.grid}>
          <div style={styles.card}>
            <Package size={22} />
            <h2>{products.length}</h2>
            <p style={styles.muted}>TOTAL PRODUCTS</p>
          </div>
          <div style={styles.card}>
            <ShoppingBag size={22} />
            <h2>{orders.length}</h2>
            <p style={styles.muted}>TOTAL ORDERS</p>
          </div>
          <div style={styles.card}>
            <LayoutDashboard size={22} />
            <h2>{orders.filter(o => o.status === "pending").length}</h2>
            <p style={styles.muted}>PENDING ORDERS</p>
          </div>
        </div>

        <div style={styles.tabs}>
          <button
            style={{ ...styles.tab, ...(tab === "products" ? styles.activeTab : {}) }}
            onClick={() => setTab("products")}
          >
            <Package size={16} /> PRODUCTS
          </button>
          <button
            style={{ ...styles.tab, ...(tab === "orders" ? styles.activeTab : {}) }}
            onClick={() => setTab("orders")}
          >
            <ShoppingBag size={16} /> ORDERS
          </button>
          <button style={styles.tab} onClick={loadData}>
            <RefreshCw size={16} /> REFRESH
          </button>
        </div>

        {message && (
          <div role="status" style={{ ...styles.card, borderLeft: "4px solid #777" }}>
            {message}
            <button style={{ float: "right", border: 0, background: "none", cursor: "pointer" }} onClick={() => setMessage("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {tab === "products" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 20 }}>
              <h2>Products</h2>
              <button style={styles.button} onClick={openAdd}>
                <Plus size={17} /> ADD PRODUCT
              </button>
            </div>

            {products.length === 0 ? (
              <div style={styles.card}>No products yet. Add your first product.</div>
            ) : (
              <div style={styles.grid}>
                {products.map(product => (
                  <article key={product.id} style={styles.card}>
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} style={styles.productImage} />
                    ) : (
                      <div style={{ ...styles.productImage, display: "grid", placeItems: "center" }}>NO IMAGE</div>
                    )}
                    <h3>{product.name}</h3>
                    <p style={styles.muted}>{product.category} · Stock: {product.stock}</p>
                    <strong>{money(product.price)}</strong>
                    <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                      <button style={styles.smallButton} onClick={() => openEdit(product)}>
                        <Edit3 size={15} /> EDIT
                      </button>
                      <button style={styles.smallButton} onClick={() => deleteProduct(product)}>
                        <Trash2 size={15} /> DELETE
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "orders" && (
          <>
            <h2>Customer Orders</h2>
            {orders.length === 0 ? (
              <div style={styles.card}>No customer orders yet.</div>
            ) : (
              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      {["ORDER", "CUSTOMER", "TOTAL", "DATE", "STATUS"].map(label => (
                        <th key={label} style={styles.cell}>{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.id}>
                        <td style={styles.cell}>
                          <strong>{order.id.slice(0, 8)}</strong>
                          <details>
                            <summary style={{ cursor: "pointer", marginTop: 7 }}>View items</summary>
                            <pre style={{ whiteSpace: "pre-wrap", fontSize: 12 }}>
                              {JSON.stringify(order.items, null, 2)}
                            </pre>
                            <p>{order.shipping_address}</p>
                          </details>
                        </td>
                        <td style={styles.cell}>
                          {order.customer_name}
                          <br />
                          <span style={styles.muted}>{order.customer_email}</span>
                          <br />
                          {order.customer_phone}
                        </td>
                        <td style={styles.cell}>{money(order.total)}</td>
                        <td style={styles.cell}>{new Date(order.created_at).toLocaleDateString("en-GB")}</td>
                        <td style={styles.cell}>
                          <select
                            value={order.status}
                            onChange={e => updateOrderStatus(order.id, e.target.value)}
                            style={{ padding: 9, border: "1px solid #ddd", maxWidth: 130 }}
                          >
                            {["pending", "processing", "shipped", "delivered", "cancelled"].map(status => (
                              <option key={status} value={status}>{status}</option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>

      {modalOpen && (
        <div style={styles.overlay} onClick={() => setModalOpen(false)}>
          <form style={styles.modal} onSubmit={saveProduct} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
              <button type="button" style={styles.smallButton} onClick={() => setModalOpen(false)}>
                <X size={17} />
              </button>
            </div>

            <label style={styles.label}>PRODUCT NAME</label>
            <input style={styles.input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />

            <label style={styles.label}>DESCRIPTION</label>
            <textarea style={{ ...styles.input, minHeight: 90 }} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />

            <label style={styles.label}>PRICE (GBP)</label>
            <input style={styles.input} type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />

            <label style={styles.label}>CATEGORY</label>
            <select style={styles.input} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
              {["T-Shirts", "Hoodies", "Sweatshirts", "Outerwear", "Accessories"].map(item => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <label style={styles.label}>STOCK QUANTITY</label>
            <input style={styles.input} type="number" min="0" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} />

            <label style={styles.label}>PRODUCT IMAGE</label>
            <input
              style={styles.input}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={e => setImageFile(e.target.files?.[0] || null)}
            />

            {imageFile && <p style={styles.muted}>Selected: {imageFile.name}</p>}
            {!imageFile && form.image_url && (
              <img src={form.image_url} alt="Current product" style={{ width: 100, height: 100, objectFit: "cover" }} />
            )}

            <button style={{ ...styles.button, width: "100%", justifyContent: "center" }} disabled={busy}>
              <Upload size={16} /> {busy ? "SAVING..." : editingId ? "SAVE CHANGES" : "PUBLISH PRODUCT"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
