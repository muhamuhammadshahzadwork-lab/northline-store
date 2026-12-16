
import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "./lib/supabase";
import {
  LayoutDashboard, Package, ShoppingBag, Users, ChartNoAxesCombined,
  Settings, LogOut, Plus, Search, Menu, X, Trash2, Edit3, Eye,
  EyeOff, Upload, RefreshCw, TrendingUp, AlertTriangle, CheckCircle,
  Clock, Truck, IndianRupee, ChevronRight
} from "lucide-react";

const money = value => new Intl.NumberFormat("en-GB", {
  style: "currency", currency: "GBP"
}).format(Number(value || 0));

const styles = {
  app: { minHeight:"100vh", background:"#f4f2ed", color:"#191916", fontFamily:"Arial,sans-serif", display:"flex" },
  sidebar: { width:245, background:"#fff", borderRight:"1px solid #e7e4dc", padding:22, display:"flex", flexDirection:"column", gap:8, flexShrink:0 },
  logo: { fontSize:23, letterSpacing:3, fontWeight:900, marginBottom:35 },
  nav: { display:"flex", alignItems:"center", gap:12, width:"100%", border:0, background:"transparent", padding:"13px 12px", borderRadius:10, textAlign:"left", cursor:"pointer", fontSize:14, color:"#62625d" },
  active: { background:"#eeece5", color:"#171714", fontWeight:700 },
  main: { flex:1, minWidth:0, padding:28 },
  top: { display:"flex", justifyContent:"space-between", alignItems:"center", gap:15, marginBottom:28, flexWrap:"wrap" },
  title: { fontSize:27, fontWeight:800, margin:"0 0 7px" },
  muted: { color:"#88877f", fontSize:13 },
  card: { background:"#fff", border:"1px solid #e9e6df", borderRadius:15, padding:20 },
  button: { border:0, borderRadius:9, background:"#191916", color:"#fff", padding:"12px 16px", fontWeight:700, cursor:"pointer", display:"inline-flex", alignItems:"center", justifyContent:"center", gap:8 },
  input: { width:"100%", boxSizing:"border-box", padding:12, border:"1px solid #dedbd3", borderRadius:8, background:"#fff", color:"#191916", outlineColor:"#777", fontSize:14 },
  label: { display:"block", fontSize:12, fontWeight:700, marginBottom:7, color:"#66645e" },
  grid: { display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(175px,1fr))", gap:14 },
  table: { width:"100%", borderCollapse:"collapse", fontSize:13, textAlign:"left" },
  cell: { padding:"14px 10px", borderBottom:"1px solid #eeece7", verticalAlign:"middle" },
  pill: { display:"inline-block", padding:"5px 9px", borderRadius:20, background:"#eeece5", fontSize:11, fontWeight:700 },
};

const navItems = [
  ["Dashboard",LayoutDashboard],["Products",Package],["Orders",ShoppingBag],
  ["Customers",Users],["Analytics",ChartNoAxesCombined],["Inventory",Settings]
];

export default function Admin() {
  const [session,setSession] = useState(null);
  const [checking,setChecking] = useState(true);
  const [loginEmail,setLoginEmail] = useState("");
  const [loginPassword,setLoginPassword] = useState("");
  const [loginError,setLoginError] = useState("");
  const [page,setPage] = useState("Dashboard");
  const [products,setProducts] = useState([]);
  const [orders,setOrders] = useState([]);
  const [loading,setLoading] = useState(false);
  const [search,setSearch] = useState("");
  const [notice,setNotice] = useState("");
  const [editing,setEditing] = useState(null);
  const [form,setForm] = useState({
    name:"",description:"",price:"",category:"T-Shirts",colour:"Black",
    tag:"NEW ARRIVAL",stock:"10",sizes:"XS,S,M,L,XL",image_url:""
  });
  const [imageFile,setImageFile] = useState(null);
  const [saving,setSaving] = useState(false);
  const [mobileMenu,setMobileMenu] = useState(false);

  useEffect(()=>{
    let mounted = true;
    supabase.auth.getSession().then(({data})=>{
      if(mounted) {
        setSession(data.session);
        setChecking(false);
      }
    });
    const {data:{subscription}} = supabase.auth.onAuthStateChange((_event,s)=>{
      setSession(s);
    });
    return ()=>{
      mounted=false;
      subscription.unsubscribe();
    };
  },[]);

  useEffect(()=>{
    if(session) loadData();
  },[session]);

  async function login(e) {
    e.preventDefault();
    setLoginError("");
    const {data,error} = await supabase.auth.signInWithPassword({
      email:loginEmail,password:loginPassword
    });
    if(error) return setLoginError(error.message);
    const {data:admin,error:adminError} = await supabase
      .from("admin_users").select("user_id")
      .eq("user_id",data.user.id).maybeSingle();
    if(adminError || !admin) {
      await supabase.auth.signOut();
      setLoginError("This account is not registered as a store administrator.");
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setProducts([]);
    setOrders([]);
  }

  async function loadData() {
    setLoading(true);
    const [p,o] = await Promise.all([
      supabase.from("products").select("*").order("created_at",{ascending:false}),
      supabase.from("orders").select("*").order("created_at",{ascending:false})
    ]);
    if(p.error) setNotice("Products: "+p.error.message);
    else setProducts(p.data || []);
    if(o.error) setNotice("Orders: "+o.error.message);
    else setOrders(o.data || []);
    setLoading(false);
  }

  function resetForm() {
    setEditing(null);
    setImageFile(null);
    setForm({
      name:"",description:"",price:"",category:"T-Shirts",colour:"Black",
      tag:"NEW ARRIVAL",stock:"10",sizes:"XS,S,M,L,XL",image_url:""
    });
  }

  function editProduct(p) {
    setEditing(p);
    setImageFile(null);
    setForm({
      name:p.name || "",description:p.description || "",price:p.price || "",
      category:p.category || "T-Shirts",colour:p.colour || "Black",
      tag:p.tag || "",stock:p.stock ?? 0,
      sizes:Array.isArray(p.sizes)?p.sizes.join(","):"XS,S,M,L,XL",
      image_url:p.image_url || ""
    });
    setPage("Products");
    window.scrollTo(0,0);
  }

  async function saveProduct(e) {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    try {
      let imageUrl = form.image_url;
      if(imageFile) {
        const ext = imageFile.name.split(".").pop();
        const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const {error:uploadError} = await supabase.storage
          .from("northline-products")
          .upload(path,imageFile,{upsert:true});
        if(uploadError) throw uploadError;
        imageUrl = supabase.storage.from("northline-products").getPublicUrl(path).data.publicUrl;
      }

      const record = {
        name:form.name.trim(),
        description:form.description,
        price:Number(form.price),
        category:form.category,
        colour:form.colour,
        tag:form.tag,
        stock:Number(form.stock),
        sizes:form.sizes.split(",").map(s=>s.trim()).filter(Boolean),
        image_url:imageUrl
      };

      if(!record.name || !record.price || record.price<=0) {
        throw new Error("Enter a product name and a valid price.");
      }
      if(!imageUrl) throw new Error("Please upload a product image.");

      const result = editing
        ? await supabase.from("products").update(record).eq("id",editing.id)
        : await supabase.from("products").insert({...record,is_active:true});

      if(result.error) throw result.error;
      setNotice(editing?"Product updated successfully.":"Product published successfully.");
      resetForm();
      await loadData();
    } catch(err) {
      setNotice(err.message || "Could not save product.");
    }
    setSaving(false);
  }

  async function toggleProduct(p) {
    const {error} = await supabase.from("products")
      .update({is_active:!p.is_active}).eq("id",p.id);
    if(error) setNotice(error.message);
    else {
      setNotice(p.is_active?"Product hidden from storefront.":"Product published to storefront.");
      loadData();
    }
  }

  async function deleteProduct(p) {
    if(!window.confirm(`Delete ${p.name}? This cannot be undone.`)) return;
    const {error} = await supabase.from("products").delete().eq("id",p.id);
    if(error) setNotice(error.message);
    else {
      setNotice("Product deleted.");
      loadData();
    }
  }

  async function updateOrder(id,status) {
    const {error} = await supabase.from("orders").update({status}).eq("id",id);
    if(error) setNotice(error.message);
    else {
      setNotice("Order status updated.");
      loadData();
    }
  }

  const customers = useMemo(()=>{
    const map = new Map();
    orders.forEach(o=>{
      const key=(o.customer_email || o.customer_name || o.id).toLowerCase();
      const old=map.get(key) || {
        name:o.customer_name,email:o.customer_email,phone:o.customer_phone,
        count:0,spent:0
      };
      old.count++;
      old.spent+=Number(o.total || 0);
      map.set(key,old);
    });
    return [...map.values()];
  },[orders]);

  const sales = orders.filter(o=>!["cancelled","canceled"].includes((o.status||"").toLowerCase()))
    .reduce((s,o)=>s+Number(o.total||0),0);
  const pending = orders.filter(o=>(o.status||"").toLowerCase()==="pending").length;
  const lowStock = products.filter(p=>Number(p.stock)<=5);
  const activeProducts = products.filter(p=>p.is_active);
  const filteredProducts = products.filter(p=>
    `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase())
  );
  const filteredOrders = orders.filter(o=>
    `${o.customer_name} ${o.customer_email} ${o.id}`.toLowerCase().includes(search.toLowerCase())
  );

  if(checking) return <div style={{padding:50}}>Loading NORTHLINE...</div>;

  if(!session) return (
    <div style={{minHeight:"100vh",background:"#f4f2ed",display:"grid",placeItems:"center",padding:20,fontFamily:"Arial"}}>
      <form onSubmit={login} style={{background:"#fff",border:"1px solid #e5e2dc",borderRadius:16,padding:30,width:"100%",maxWidth:410,boxSizing:"border-box"}}>
        <h1 style={{letterSpacing:3,margin:"0 0 8px"}}>NORTHLINE.</h1>
        <p style={{color:"#888",fontSize:12,letterSpacing:1}}>STORE MANAGEMENT</p>
        <h2 style={{marginTop:30}}>Admin Login</h2>
        {loginError && <p style={{color:"#b3261e",fontSize:13}}>{loginError}</p>}
        <label style={styles.label}>Email</label>
        <input style={{...styles.input,marginBottom:17}} type="email" required value={loginEmail} onChange={e=>setLoginEmail(e.target.value)}/>
        <label style={styles.label}>Password</label>
        <input style={{...styles.input,marginBottom:20}} type="password" required value={loginPassword} onChange={e=>setLoginPassword(e.target.value)}/>
        <button style={{...styles.button,width:"100%"}}>Sign In</button>
      </form>
    </div>
  );

  const stat = (label,value,Icon,sub)=>(
    <div style={styles.card}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <span style={styles.muted}>{label}</span><Icon size={19} color="#777"/>
      </div>
      <div style={{fontSize:27,fontWeight:800,marginTop:17}}>{value}</div>
      <div style={{fontSize:11,color:"#89877f",marginTop:8}}>{sub}</div>
    </div>
  );

  const heading = {
    Dashboard:["Welcome back.","Here's what's happening with your store."],
    Products:["Product catalogue","Manage your NORTHLINE collection."],
    Orders:["Order management","Track and manage customer orders."],
    Customers:["Customers","Your customer directory and order history."],
    Analytics:["Store analytics","Performance based on recorded orders."],
    Inventory:["Inventory","Monitor stock and low-stock products."]
  }[page];

  return (
    <div style={styles.app}>
      {mobileMenu && <div onClick={()=>setMobileMenu(false)} style={{position:"fixed",inset:0,background:"#0005",zIndex:5}}/>}
      <aside style={{
        ...styles.sidebar,
        position:"sticky",top:0,height:"100vh",boxSizing:"border-box",
        ...(typeof window!=="undefined" && window.innerWidth<760
          ? {position:"fixed",zIndex:6,top:0,left:mobileMenu?0:-270,height:"100vh",transition:"left .2s"}:{})
      }}>
        <div style={styles.logo}>NORTHLINE.</div>
        <div style={{fontSize:10,letterSpacing:2,color:"#999",marginBottom:8}}>STORE MANAGEMENT</div>
        {navItems.map(([name,Icon])=>(
          <button key={name} style={{...styles.nav,...(page===name?styles.active:{})}} onClick={()=>{setPage(name);setMobileMenu(false);setSearch("");}}>
            <Icon size={18}/>{name}
          </button>
        ))}
        <div style={{flex:1}}/>
        <button style={styles.nav} onClick={loadData}><RefreshCw size={17}/>Refresh data</button>
        <button style={styles.nav} onClick={logout}><LogOut size={17}/>Sign out</button>
        <div style={{fontSize:11,color:"#aaa",marginTop:15}}>NORTHLINE® ADMIN</div>
      </aside>

      <main style={styles.main}>
        <div style={styles.top}>
          <div style={{display:"flex",gap:12,alignItems:"center"}}>
            <button onClick={()=>setMobileMenu(true)} style={{...styles.nav,width:"auto",display:"none"}} className="northline-menu"><Menu/></button>
            <div><h1 style={styles.title}>{heading[0]}</h1><span style={styles.muted}>{heading[1]}</span></div>
          </div>
          <div style={{display:"flex",gap:10,alignItems:"center"}}>
            <span style={styles.muted}>{session.user.email}</span>
            <button onClick={loadData} style={{...styles.button,padding:10}}><RefreshCw size={16}/></button>
          </div>
        </div>

        {notice && <div role="status" style={{background:"#eeece5",padding:13,borderRadius:9,marginBottom:18,fontSize:13,display:"flex",justifyContent:"space-between",gap:10}}>{notice}<button onClick={()=>setNotice("")} style={{border:0,background:"none",cursor:"pointer"}}><X size={16}/></button></div>}

        {page==="Dashboard" && <>
          <div style={styles.grid}>
            {stat("Recorded sales",money(sales),TrendingUp,"Based on saved non-cancelled orders")}
            {stat("Total orders",orders.length,ShoppingBag,`${pending} pending orders`)}
            {stat("Customers",customers.length,Users,"Unique customer email addresses")}
            {stat("Active products",activeProducts.length,Package,"Published products")}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:16,marginTop:18}}>
            <section style={styles.card}>
              <h3>Recent orders</h3>
              {orders.slice(0,6).map(o=><div key={o.id} style={{padding:"13px 0",borderBottom:"1px solid #eee",display:"flex",justifyContent:"space-between",gap:10}}>
                <div><b>{o.customer_name}</b><div style={styles.muted}>{new Date(o.created_at).toLocaleDateString("en-GB")}</div></div>
                <div style={{textAlign:"right"}}><b>{money(o.total)}</b><div style={styles.muted}>{o.status}</div></div>
              </div>)}
              {!orders.length && <p style={styles.muted}>No orders received yet.</p>}
            </section>
            <section style={styles.card}>
              <h3>Inventory snapshot</h3>
              <h1 style={{fontSize:36}}>{lowStock.length}</h1>
              <p style={styles.muted}>Products with 5 or fewer units in stock</p>
              {lowStock.slice(0,5).map(p=><div key={p.id} style={{padding:"10px 0",borderBottom:"1px solid #eee",display:"flex",justifyContent:"space-between"}}>{p.name}<b>{p.stock} left</b></div>)}
              {!lowStock.length && <p style={styles.muted}>All products are above the low-stock threshold.</p>}
            </section>
          </div>
          <section style={{...styles.card,marginTop:18}}>
            <h3>Best-selling products</h3>
            <p style={styles.muted}>Sales rankings will be available when order items are stored with product IDs.</p>
            {products.slice(0,5).map(p=><div key={p.id} style={{display:"flex",alignItems:"center",gap:12,padding:"9px 0"}}>
              <img src={p.image_url} alt="" style={{width:43,height:48,objectFit:"cover",borderRadius:6}}/>
              <div><b>{p.name}</b><div style={styles.muted}>{money(p.price)} · Stock {p.stock}</div></div>
            </div>)}
          </section>
        </>}

        {page==="Products" && <>
          <section style={{...styles.card,marginBottom:18}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:12,flexWrap:"wrap"}}>
              <h2 style={{margin:0}}>{editing?"Edit product":"Add a product"}</h2>
              {editing && <button style={styles.button} onClick={resetForm}>Cancel edit</button>}
            </div>
            <form onSubmit={saveProduct} style={{marginTop:20}}>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:14}}>
                {[
                  ["Product name","name"],["Price (£)","price"],["Colour","colour"],["Stock quantity","stock"],["Tag e.g. NEW ARRIVAL","tag"],["Sizes (comma separated)","sizes"]
                ].map(([label,key])=><div key={key}><label style={styles.label}>{label}</label><input style={styles.input} required={["name","price"].includes(key)} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/></div>)}
                <div><label style={styles.label}>Category</label><select style={styles.input} value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{["T-Shirts","Hoodies","Sweatshirts","Outerwear","Accessories"].map(x=><option key={x}>{x}</option>)}</select></div>
                <div><label style={styles.label}>Product image</label><input style={styles.input} type="file" accept="image/*" onChange={e=>setImageFile(e.target.files?.[0] || null)}/></div>
              </div>
              <div style={{marginTop:14}}><label style={styles.label}>Description</label><textarea style={{...styles.input,minHeight:85}} value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></div>
              {form.image_url && !imageFile && <img src={form.image_url} alt="Current product" style={{width:85,height:90,objectFit:"cover",marginTop:12}}/>}
              <button disabled={saving} style={{...styles.button,marginTop:16,opacity:saving?.6:1}}><Plus size={17}/>{saving?"Saving...":editing?"Save changes":"Publish product"}</button>
            </form>
          </section>
          <div style={{display:"flex",justifyContent:"space-between",gap:12,marginBottom:12,flexWrap:"wrap"}}>
            <h2>All products ({products.length})</h2>
            <input style={{...styles.input,maxWidth:260}} placeholder="Search products..." value={search} onChange={e=>setSearch(e.target.value)}/>
          </div>
          <section style={{...styles.card,overflowX:"auto"}}>
            <table style={styles.table}><thead><tr>{["Product","Price","Stock","Visibility","Actions"].map(x=><th key={x} style={styles.cell}>{x}</th>)}</tr></thead>
              <tbody>{filteredProducts.map(p=><tr key={p.id}>
                <td style={styles.cell}><div style={{display:"flex",alignItems:"center",gap:10}}><img src={p.image_url} alt="" style={{width:44,height:48,objectFit:"cover",borderRadius:5}}/><div><b>{p.name}</b><div style={styles.muted}>{p.category}</div></div></div></td>
                <td style={styles.cell}>{money(p.price)}</td><td style={styles.cell}>{p.stock}</td>
                <td style={styles.cell}><span style={styles.pill}>{p.is_active?"Published":"Hidden"}</span></td>
                <td style={styles.cell}><div style={{display:"flex",gap:7}}><button title="Edit" onClick={()=>editProduct(p)}><Edit3 size={16}/></button><button title={p.is_active?"Hide":"Publish"} onClick={()=>toggleProduct(p)}>{p.is_active?<EyeOff size={16}/>:<Eye size={16}/>}</button><button title="Delete" onClick={()=>deleteProduct(p)}><Trash2 size={16}/></button></div></td>
              </tr>)}</tbody>
            </table>
            {!filteredProducts.length && <p style={styles.muted}>No products found.</p>}
          </section>
        </>}

        {page==="Orders" && <>
          <input style={{...styles.input,maxWidth:330,marginBottom:15}} placeholder="Search orders or customers..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <section style={{...styles.card,overflowX:"auto"}}>
            <table style={styles.table}><thead><tr>{["Customer","Date","Total","Status","Update status"].map(x=><th style={styles.cell} key={x}>{x}</th>)}</tr></thead>
              <tbody>{filteredOrders.map(o=><tr key={o.id}>
                <td style={styles.cell}><b>{o.customer_name}</b><div style={styles.muted}>{o.customer_email}</div><div style={styles.muted}>{o.customer_phone}</div></td>
                <td style={styles.cell}>{new Date(o.created_at).toLocaleDateString("en-GB")}</td>
                <td style={styles.cell}>{money(o.total)}</td><td style={styles.cell}><span style={styles.pill}>{o.status}</span></td>
                <td style={styles.cell}><select style={{...styles.input,minWidth:130}} value={o.status} onChange={e=>updateOrder(o.id,e.target.value)}>{["pending","processing","shipped","delivered","cancelled"].map(s=><option key={s}>{s}</option>)}</select></td>
              </tr>)}</tbody>
            </table>
            {!filteredOrders.length && <p style={styles.muted}>No orders found.</p>}
          </section>
        </>}

        {page==="Customers" && <section style={{...styles.card,overflowX:"auto"}}>
          <table style={styles.table}><thead><tr>{["Customer","Email","Phone","Orders","Total spent"].map(x=><th style={styles.cell} key={x}>{x}</th>)}</tr></thead>
            <tbody>{customers.map((c,i)=><tr key={i}><td style={styles.cell}><b>{c.name}</b></td><td style={styles.cell}>{c.email}</td><td style={styles.cell}>{c.phone}</td><td style={styles.cell}>{c.count}</td><td style={styles.cell}>{money(c.spent)}</td></tr>)}</tbody>
          </table>
          {!customers.length && <p style={styles.muted}>Customers appear here after their first order.</p>}
        </section>}

        {page==="Analytics" && <>
          <div style={styles.grid}>
            {stat("Recorded revenue",money(sales),TrendingUp,"Non-cancelled orders")}
            {stat("Average order value",money(orders.length?sales/orders.length:0),IndianRupee,"Based on recorded orders")}
            {stat("Orders",orders.length,ShoppingBag,"All order statuses")}
            {stat("Customers",customers.length,Users,"Unique customers")}
          </div>
          <section style={{...styles.card,marginTop:18}}>
            <h3>Recent order revenue</h3>
            {orders.slice(0,10).reverse().map(o=><div key={o.id} style={{padding:"11px 0",borderBottom:"1px solid #eee",display:"flex",justifyContent:"space-between"}}><span>{new Date(o.created_at).toLocaleDateString("en-GB")} · {o.customer_name}</span><b>{money(o.total)}</b></div>)}
            {!orders.length && <p style={styles.muted}>Analytics will appear when customers place orders.</p>}
          </section>
        </>}

        {page==="Inventory" && <section style={{...styles.card,overflowX:"auto"}}>
          <h2>Stock levels</h2>
          <table style={styles.table}><thead><tr>{["Product","Category","Available stock","Alert"].map(x=><th style={styles.cell} key={x}>{x}</th>)}</tr></thead>
            <tbody>{products.map(p=><tr key={p.id}><td style={styles.cell}>{p.name}</td><td style={styles.cell}>{p.category}</td><td style={styles.cell}><b>{p.stock}</b></td><td style={styles.cell}>{Number(p.stock)<=5?<span style={{color:"#a33"}}><AlertTriangle size={14}/> Low stock</span>:<span style={{color:"#39734d"}}>In stock</span>}</td></tr>)}</tbody>
          </table>
        </section>}

        {loading && <div style={{marginTop:18,...styles.muted}}>Refreshing store data...</div>}
        <div style={{marginTop:30,...styles.muted}}>NORTHLINE® · STORE MANAGEMENT</div>
      </main>
      <style>{`
        @media(max-width:760px){
          main{padding:18px!important}
          .northline-menu{display:inline-flex!important}
        }
        button:disabled{opacity:.5;cursor:not-allowed}
        button:hover{opacity:.85}
        input,textarea,select{font-family:inherit}
      `}</style>
    </div>
  );
}
