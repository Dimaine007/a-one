import { supabase } from "./supabase";
import { useState, useEffect, useReducer, useRef } from "react";
import aone from "./assets/aone.png";
import aone1 from "./assets/aone1.png";

// Category images — add these files to /src/assets/ with these exact names
import foodImg from "./assets/food.png";
import fashionImg from "./assets/fashion.png";
import electronicsImg from "./assets/electronics.png";
import beautyImg from "./assets/beauty.png";
import booksImg from "./assets/books.png";
import homeImg from "./assets/home.png";
import sportsImg from "./assets/sports.png";
import phonesImg from "./assets/phones.png";
import vehiclesImg from "./assets/vehicles.png";
import propertiesImg from "./assets/properties.png";

// ─── DATA ─────────────────────────────────────────────────────────────────────
const NIGERIAN_STATES = [
  "Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno",
  "Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT - Abuja","Gombe",
  "Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos",
  "Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto",
  "Taraba","Yobe","Zamfara"
];

const CITIES_BY_STATE = {
  "Lagos": ["Lagos Island","Lagos Mainland","Ikeja","Lekki","Victoria Island","Surulere","Alimosho","Badagry","Epe","Ikorodu","Mushin","Ojo"],
  "FCT - Abuja": ["Central Area","Garki","Wuse","Maitama","Asokoro","Gwarinpa","Kubwa","Kuje","Gwagwalada"],
  "Rivers": ["Port Harcourt","Obio-Akpor","Okrika","Eleme","Bonny","Ahoada","Degema"],
  "Kano": ["Kano Municipal","Fagge","Dala","Gwale","Nasarawa","Tarauni","Ungogo"],
  "Oyo": ["Ibadan North","Ibadan South","Ogbomoso","Oyo","Iseyin","Saki"],
  "Anambra": ["Awka","Onitsha","Nnewi","Ekwulobia","Agulu","Ihiala"],
  "Enugu": ["Enugu","Nsukka","Agbani","Oji River","Udi"],
  "Delta": ["Warri","Asaba","Sapele","Ughelli","Agbor"],
  "Edo": ["Benin City","Auchi","Ekpoma","Uromi","Igarra"],
  "Kaduna": ["Kaduna","Zaria","Kafanchan","Kagoro","Saminaka"],
};

const categoryData = {
  "Food & Groceries": {
    icon: foodImg, color: "#16A34A",
    subcategories: ["Fresh Produce","Grains & Cereals","Cooking Oil & Spices","Beverages","Snacks & Confectionery","Dairy & Eggs","Frozen Foods","Organic & Natural"],
  },
  "Fashion": {
    icon: fashionImg, color: "#9333EA",
    subcategories: ["Men's Clothing","Women's Clothing","Children's Clothing","Shoes & Footwear","Bags & Purses","Accessories & Jewelry","Traditional Attire","Sportswear"],
  },
  "Electronics": {
    icon: electronicsImg, color: "#2563EB",
    subcategories: ["Televisions","Laptops & Computers","Audio & Sound","Cameras","Home Appliances","Gaming","Cables & Accessories","Smart Devices"],
  },
  "Health & Beauty": {
    icon: beautyImg, color: "#EC4899",
    subcategories: ["Skincare","Hair Care","Fragrances","Vitamins & Supplements","Medical Supplies","Oral Care","Baby Care","Men's Grooming"],
  },
  "Books & Education": {
    icon: booksImg, color: "#D97706",
    subcategories: ["Textbooks","Religious Books","Fiction & Literature","Children's Books","Professional & Career","Stationery","Online Courses","Magazines"],
  },
  "Home & Living": {
    icon: homeImg, color: "#0891B2",
    subcategories: ["Furniture","Bedding & Pillows","Kitchen & Cookware","Cleaning Supplies","Décor & Artwork","Lighting","Garden & Outdoor","Storage & Organisation"],
  },
  "Sports": {
    icon: sportsImg, color: "#EA580C",
    subcategories: ["Football","Basketball & Tennis","Gym & Fitness","Outdoor & Camping","Swimming","Cycling","Martial Arts","Sports Nutrition"],
  },
  "Phones & Tablets": {
    icon: phonesImg, color: "#7C3AED",
    subcategories: ["Android Phones","iPhones","Tablets","Phone Cases","Screen Protectors","Chargers & Cables","Power Banks","SIM & Data"],
  },
  "Vehicles": {
    icon: vehiclesImg, color: "#1D4ED8",
    subcategories: ["Cars","Motorcycles","Trucks & Buses","Spare Parts","Tyres & Rims","Car Accessories","Boats","Bicycles"],
  },
  "Properties": {
    icon: propertiesImg, color: "#064E3B",
    subcategories: ["Houses for Sale","Houses for Rent","Land","Commercial Property","Short Stays","Student Housing","Office Space","Warehouses"],
  },
};

// NOTE: demo product ids are offset into the 900000s so they never collide
// with real bigint ids coming back from the Supabase `products` table.
const allProducts = [
  { id:900001, name:"Fresh Tomatoes (10kg)", price:3200, category:"Food & Groceries", subcategory:"Fresh Produce", seller:"FarmFresh NG", sellerId:2, images:["🍅","🍅"], rating:4.5, stock:50, state:"Lagos", city:"Surulere", condition:"New", postedAt: Date.now()-86400000*2, description:"Fresh farm tomatoes, harvested daily. Perfect for cooking and market resale." },
  { id:900002, name:"Nike Air Max 270", price:45000, category:"Fashion", subcategory:"Shoes & Footwear", seller:"StyleHub Lagos", sellerId:2, images:["👟","👟"], rating:4.8, stock:20, state:"Lagos", city:"Lekki", condition:"Used", postedAt: Date.now()-3600000*5, description:"Original Nike Air Max 270. Available in sizes 40-45. UK-used, excellent condition." },
  { id:900003, name:'Samsung 43" Smart TV', price:280000, category:"Electronics", subcategory:"Televisions", seller:"TechZone Abuja", sellerId:2, images:["📺","📺"], rating:4.6, stock:8, state:"FCT - Abuja", city:"Wuse", condition:"New", postedAt: Date.now()-86400000, description:"Brand new Samsung Smart TV. 4K resolution, Netflix & YouTube built-in." },
  { id:900004, name:"Paracetamol 500mg (100tabs)", price:350, category:"Health & Beauty", subcategory:"Medical Supplies", seller:"PharmaDirect", sellerId:2, images:["💊","💊"], rating:4.9, stock:200, state:"Oyo", city:"Ibadan North", condition:"New", postedAt: Date.now()-86400000*4, description:"Standard paracetamol tablets. NAFDAC approved. In-store pickup available." },
  { id:900005, name:"WAEC English Textbook", price:3500, category:"Books & Education", subcategory:"Textbooks", seller:"LearnNow", sellerId:2, images:["📚","📚"], rating:4.3, stock:100, state:"Anambra", city:"Onitsha", condition:"New", postedAt: Date.now()-86400000*7, description:"Complete WAEC syllabus English language textbook, 2023 edition." },
  { id:900006, name:"L-Shape Dining Set (6-seater)", price:95000, category:"Home & Living", subcategory:"Furniture", seller:"HomeCraft NG", sellerId:2, images:["🪑","🪑"], rating:4.4, stock:12, state:"Delta", city:"Warri", condition:"New", postedAt: Date.now()-86400000*3, description:"Premium wooden dining set. Delivery available in Delta and Edo states." },
  { id:900007, name:"Arsenal 2024 Jersey", price:12000, category:"Sports", subcategory:"Football", seller:"SportZone", sellerId:2, images:["⚽","⚽"], rating:4.7, stock:35, state:"Lagos", city:"Ikeja", condition:"New", postedAt: Date.now()-3600000*12, description:"Official Arsenal home kit 2023/2024. All sizes available. Grade A quality." },
  { id:900008, name:"iPhone 15 Silicone Case", price:2500, category:"Phones & Tablets", subcategory:"Phone Cases", seller:"AccessoryKing", sellerId:2, images:["📱","📱"], rating:4.2, stock:150, state:"Kano", city:"Kano Municipal", condition:"New", postedAt: Date.now()-86400000*5, description:"Premium silicone case for iPhone 15. Multiple colours. MagSafe compatible." },
  { id:900009, name:"Groundnut Oil 5L", price:6500, category:"Food & Groceries", subcategory:"Cooking Oil & Spices", seller:"FarmFresh NG", sellerId:2, images:["🫙","🫙"], rating:4.6, stock:80, state:"Lagos", city:"Mushin", condition:"New", postedAt: Date.now()-86400000*1, description:"Pure refined groundnut oil. No additives. Bulk orders welcome." },
  { id:900010, name:"Ankara Fabric (6 yards)", price:8500, category:"Fashion", subcategory:"Traditional Attire", seller:"FabricWorld", sellerId:2, images:["🧵","🧵"], rating:4.8, stock:60, state:"Enugu", city:"Onitsha", condition:"New", postedAt: Date.now()-86400000*6, description:"Quality Ankara fabric. Colourfast, machine washable. Various patterns available." },
  { id:900011, name:"Dell Laptop Stand (Adjustable)", price:7500, category:"Electronics", subcategory:"Laptops & Computers", seller:"TechZone Abuja", sellerId:2, images:["💻","💻"], rating:4.5, stock:45, state:"FCT - Abuja", city:"Garki", condition:"New", postedAt: Date.now()-3600000*8, description:"Ergonomic aluminum laptop stand. Compatible with all laptops up to 17 inches." },
  { id:900012, name:"Pure Shea Butter 500g", price:1200, category:"Health & Beauty", subcategory:"Skincare", seller:"NaturalGlow", sellerId:2, images:["🧴","🧴"], rating:4.7, stock:90, state:"Rivers", city:"Port Harcourt", condition:"New", postedAt: Date.now()-86400000*2, description:"100% unrefined raw shea butter. Sourced from northern Nigeria. Wholesale available." },
  { id:900013, name:"Children's Illustrated Bible", price:4200, category:"Books & Education", subcategory:"Religious Books", seller:"LearnNow", sellerId:2, images:["📖","📖"], rating:5.0, stock:70, state:"Oyo", city:"Ibadan North", condition:"New", postedAt: Date.now()-86400000*8, description:"Full-colour illustrated Bible for children ages 4-12. Hardcover." },
  { id:900014, name:"King-Size Bedsheet Set", price:15000, category:"Home & Living", subcategory:"Bedding & Pillows", seller:"HomeCraft NG", sellerId:2, images:["🛏️","🛏️"], rating:4.3, stock:30, state:"Edo", city:"Benin City", condition:"New", postedAt: Date.now()-3600000*20, description:"Luxury 600-thread cotton bedsheet set. Includes 2 pillowcases. King size." },
  { id:900015, name:"Pro Gym Gloves (Pair)", price:4500, category:"Sports", subcategory:"Gym & Fitness", seller:"SportZone", sellerId:2, images:["🥊","🥊"], rating:4.6, stock:55, state:"Lagos", city:"Victoria Island", condition:"New", postedAt: Date.now()-86400000*9, description:"Anti-slip gym gloves with wrist support. Ideal for weightlifting." },
  { id:900016, name:"Tecno Spark 20 (128GB)", price:120000, category:"Phones & Tablets", subcategory:"Android Phones", seller:"PhoneWorld", sellerId:2, images:["📲","📲"], rating:4.4, stock:18, state:"Kano", city:"Fagge", condition:"New", postedAt: Date.now()-3600000*6, description:"Brand new Tecno Spark 20. 128GB storage, 8GB RAM. With accessories." },
  { id:900017, name:"Toyota Camry 2015", price:6500000, category:"Vehicles", subcategory:"Cars", seller:"AutoDeal NG", sellerId:2, images:["🚗","🚗"], rating:4.2, stock:1, state:"Lagos", city:"Lagos Island", condition:"Used", postedAt: Date.now()-3600000*3, description:"2015 Toyota Camry LE. Foreign-used (USA). Full option, leather seats, DVD." },
  { id:900018, name:"3-Bedroom Flat (Rent)", price:800000, category:"Properties", subcategory:"Houses for Rent", seller:"HomeFinders NG", sellerId:2, images:["🏢","🏢"], rating:4.0, stock:1, state:"FCT - Abuja", city:"Gwarinpa", condition:"Used", postedAt: Date.now()-86400000*14, description:"Spacious 3-bedroom flat. 2 bathrooms, tiled, security. Annual rent ₦800,000." },
];

// ─── INITIAL STATE ────────────────────────────────────────────────────────────
const initialState = {
  darkMode: false,
  user: null,
  cart: [],
  products: allProducts,
  users: [
    { id:1, username:"buyer1", password:"pass123", role:"buyer", name:"Amaka Johnson", email:"amaka@email.com" },
    { id:2, username:"seller1", password:"sell123", role:"seller", name:"Chidi Obi", email:"chidi@email.com", storeName:"TechZone Abuja", storeDesc:"Best electronics in Abuja", state:"FCT - Abuja", city:"Wuse" },
  ],
  orders: [],
  conversations: {
    "demo-1": {
      id:"demo-1", buyerId:1, buyerName:"Amaka Johnson",
      sellerId:2, sellerName:"Chidi Obi", storeName:"TechZone Abuja",
      productId:900003, productName:'Samsung 43" Smart TV', productPrice:280000,
      messages:[
        { id:1, senderId:1, senderName:"Amaka Johnson", text:"Hi! Is the Samsung TV still available?", time:"10:30 AM", type:"text" },
        { id:2, senderId:2, senderName:"Chidi Obi", text:"Yes, brand new in box! Are you interested?", time:"10:32 AM", type:"text" },
        { id:3, senderId:1, senderName:"Amaka Johnson", text:"Can you do ₦250,000? I'll pay immediately.", time:"10:35 AM", type:"text" },
        { id:4, senderId:2, senderName:"Chidi Obi", text:"Best I can do is ₦265,000 — already a discount.", time:"10:37 AM", type:"offer", offer:{ amount:265000, status:"pending", fromSeller:true } },
      ],
      lastMessage:"Best I can do is ₦265,000...", updatedAt: Date.now()-3600000,
    }
  },
  // navigation
  page: "home",          // home | login | register-buyer | register-seller | subcategories | products | product-detail | cart | checkout | order-success | orders | inbox | messages | seller-dashboard | add-product
  activeCategory: null,
  activeSubcategory: null,
  activeProduct: null,
  activeChatId: null,
  // filters
  filterState: "",
  filterCity: "",
  filterSort: "newest",  // newest | oldest | price-asc | price-desc
  searchQuery: "",
  notification: null,
};

// ─── REDUCER ──────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case "TOGGLE_DARK": return { ...state, darkMode: !state.darkMode };
    case "SET_PAGE": return { ...state, page: action.payload };
    case "GO_CATEGORY": return { ...state, activeCategory: action.payload, activeSubcategory: null, page: "subcategories" };
    case "GO_SUBCATEGORY": return { ...state, activeSubcategory: action.payload, page: "products" };
    case "VIEW_PRODUCT": return { ...state, activeProduct: action.payload, page: "product-detail" };
    case "SET_FILTER": return { ...state, [action.key]: action.value };
    case "LOGIN": {
      const dest = action.payload.role === "seller" ? "seller-dashboard" : "home";
      return { ...state, user: action.payload, page: dest };
    }
    case "LOGOUT": return { ...state, user: null, cart: [], page: "home" };
    case "ADD_TO_CART": {
      const exists = state.cart.find(i => i.id === action.payload.id);
      if (exists) return { ...state, cart: state.cart.map(i => i.id === action.payload.id ? { ...i, qty: i.qty+1 } : i) };
      return { ...state, cart: [...state.cart, { ...action.payload, qty:1 }] };
    }
    case "REMOVE_FROM_CART": return { ...state, cart: state.cart.filter(i => i.id !== action.payload) };
    case "UPDATE_QTY": return { ...state, cart: state.cart.map(i => i.id === action.payload.id ? { ...i, qty: action.payload.qty } : i).filter(i => i.qty > 0) };
    case "PLACE_ORDER": {
      const order = { id: Date.now(), items: state.cart, total: action.payload.total, user: state.user.name, date: new Date().toLocaleDateString(), status: "Processing" };
      return { ...state, orders: [...state.orders, order], cart: [], page: "order-success" };
    }
    case "REGISTER_USER": return { ...state, users: [...state.users, action.payload] };
    case "NOTIFY": return { ...state, notification: action.payload };
    case "CLEAR_NOTIFY": return { ...state, notification: null };
    case "ADD_PRODUCT": return { ...state, products: [action.payload, ...state.products] };
    case "SET_REMOTE_PRODUCTS": {
      // Merge products loaded from Supabase with the local demo catalogue,
      // remote (real) listings first, skipping any id collisions.
      const remoteIds = new Set(action.payload.map(p => p.id));
      const localOnly = state.products.filter(p => !remoteIds.has(p.id));
      return { ...state, products: [...action.payload, ...localOnly] };
    }
    // messaging
    case "OPEN_CHAT": return { ...state, activeChatId: action.payload, page: "messages" };
    case "START_CONVO": {
      const { product, buyer, seller } = action.payload;
      const convoId = `${buyer.id}-${seller.id}-${product.id}`;
      if (state.conversations[convoId]) return { ...state, activeChatId: convoId, page: "messages" };
      const newConvo = {
        id: convoId, buyerId: buyer.id, buyerName: buyer.name,
        sellerId: seller.id, sellerName: seller.name, storeName: seller.storeName || seller.name,
        productId: product.id, productName: product.name, productPrice: product.price,
        messages: [], lastMessage: "New conversation", updatedAt: Date.now(),
      };
      return { ...state, conversations: { ...state.conversations, [convoId]: newConvo }, activeChatId: convoId, page: "messages" };
    }
    case "SEND_MESSAGE": {
      const { convoId, message } = action.payload;
      const convo = state.conversations[convoId];
      return { ...state, conversations: { ...state.conversations, [convoId]: { ...convo, messages: [...convo.messages, message], lastMessage: message.text || "💰 Offer", updatedAt: Date.now() } } };
    }
    case "RESPOND_OFFER": {
      const { convoId, msgId, response } = action.payload;
      const convo = state.conversations[convoId];
      const msgs = convo.messages.map(m => m.id === msgId ? { ...m, offer: { ...m.offer, status: response } } : m);
      const sys = { id: Date.now(), senderId:0, type:"system", text: response === "accepted" ? "✅ Offer accepted! Price agreed." : "❌ Offer declined.", time: new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) };
      return { ...state, conversations: { ...state.conversations, [convoId]: { ...convo, messages: [...msgs, sys], updatedAt: Date.now() } } };
    }
    default: return state;
  }
}

// ─── THEME ────────────────────────────────────────────────────────────────────
const getS = (dark) => ({
  bg: dark ? "#0F0F0F" : "#FFFFFF",
  surface: dark ? "#1A1A1A" : "#F8FAFC",
  card: dark ? "#222" : "#FFFFFF",
  border: dark ? "#2E2E2E" : "#E2E8F0",
  text: dark ? "#F1F5F9" : "#0F172A",
  sub: dark ? "#94A3B8" : "#64748B",
  green: "#16A34A",
  yellow: "#EAB308",
  gLight: dark ? "#14532D" : "#DCFCE7",
  yLight: dark ? "#3D2006" : "#FEF9C3",
  nav: "#16A34A",
  iBg: dark ? "#1E1E1E" : "#F1F5F9",
  iBd: dark ? "#374151" : "#CBD5E1",
  shadow: dark ? "0 2px 16px rgba(0,0,0,0.6)" : "0 2px 16px rgba(0,0,0,0.07)",
  msgMe: "#16A34A",
  msgThem: dark ? "#2A2A2A" : "#F1F5F9",
  offerBg: dark ? "#1E2D3D" : "#EFF6FF",
  offerBd: dark ? "#1E4BAA" : "#BFDBFE",
});

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const iSt = s => ({ display:"block", width:"100%", padding:"11px 14px", borderRadius:10, border:`1.5px solid ${s.iBd}`, background:s.iBg, color:s.text, fontSize:14, marginBottom:12, outline:"none", boxSizing:"border-box" });
const pBtn = s => ({ display:"block", width:"100%", background:s.green, color:"#fff", border:"none", borderRadius:12, padding:"13px 0", fontWeight:800, fontSize:15, cursor:"pointer", marginTop:4 });
const sBtn = s => ({ display:"block", width:"100%", background:"transparent", color:s.green, border:`2px solid ${s.green}`, borderRadius:12, padding:"11px 0", fontWeight:700, fontSize:14, cursor:"pointer" });
const navB = { background:"rgba(255,255,255,0.15)", color:"#fff", border:"none", borderRadius:8, padding:"6px 12px", cursor:"pointer", fontSize:13, fontWeight:600 };
const qBtn = s => ({ background:s.surface, color:s.text, border:`1px solid ${s.border}`, borderRadius:6, width:30, height:30, cursor:"pointer", fontWeight:800, fontSize:18, display:"flex", alignItems:"center", justifyContent:"center" });

// Converts an uploaded File into a base64 data URL — used only for the local
// preview thumbnails in AddProductPage before the file is uploaded to Storage.
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Renders a product's image slot: a real photo (base64 preview or a Supabase
// Storage https URL) if present, otherwise falls back to the emoji
// placeholders used by the original demo data.
function ProductImg({ src, fontSize = 40 }) {
  const isPhoto = typeof src === "string" && (src.startsWith("data:") || src.startsWith("http"));
  if (isPhoto) {
    return <img src={src} alt="" style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }} />;
  }
  return <span style={{ fontSize, lineHeight:1 }}>{src || "📦"}</span>;
}

// Small "New" / "Used" pill, meant to sit in the top-left corner of a
// product image so buyers see condition at a glance without clicking in.
function ConditionBadge({ condition, s }) {
  if (!condition) return null;
  const isNew = condition === "New";
  return (
    <span style={{
      position:"absolute", top:8, left:8,
      background: isNew ? s.green : "#D97706",
      color:"#fff", fontSize:10, fontWeight:800,
      borderRadius:20, padding:"3px 9px",
      boxShadow:"0 1px 4px rgba(0,0,0,0.25)",
      letterSpacing:"0.3px",
    }}>
      {isNew ? "✨ NEW" : "♻️ USED"}
    </span>
  );
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ msg, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div style={{ position:"fixed", top:70, right:16, background:"#16A34A", color:"#fff", padding:"10px 18px", borderRadius:10, zIndex:9999, fontWeight:600, fontSize:13, boxShadow:"0 4px 16px rgba(0,0,0,0.25)", maxWidth:280 }}>✅ {msg}</div>;
}

// ─── TOPBAR (shown on all pages) ──────────────────────────────────────────────
function Topbar({ state, dispatch, s }) {
  const cartCount = state.cart.reduce((sum,i) => sum+i.qty, 0);
  const myConvos = state.user ? Object.values(state.conversations).filter(c =>
    state.user.role === "buyer" ? c.buyerId === state.user.id : c.sellerId === state.user.id
  ).length : 0;

  return (
    <nav style={{ background:s.nav, padding:"0 14px", display:"flex", alignItems:"center", justifyContent:"space-between", height:58, position:"sticky", top:0, zIndex:200, boxShadow:"0 2px 8px rgba(0,0,0,0.25)", gap:8 }}>
      <button onClick={() => dispatch({ type:"SET_PAGE", payload:"home" })} style={{ background:"none", border:"none", cursor:"pointer", display:"flex", alignItems:"center", gap:8 }}>
        <img src={aone} alt="A-one logo" style={{ height:100, width:"auto", display:"block" }} />
        <span style={{ color:"#fff", fontSize:18, fontWeight:900, letterSpacing:"-0.5px" }}></span>
      </button>
      <div style={{ display:"flex", alignItems:"center", gap:6, flexWrap:"wrap" }}>
        {/* Dark mode */}
        <button onClick={() => dispatch({ type:"TOGGLE_DARK" })} style={{ ...navB, background: state.darkMode ? "#EAB308" : "rgba(0,0,0,0.25)", color: state.darkMode ? "#000" : "#fff", fontSize:15 }}>
          {state.darkMode ? "☀️" : "🌙"}
        </button>
        {/* Cart — always shown */}
        <button onClick={() => state.user ? dispatch({ type:"SET_PAGE", payload:"cart" }) : dispatch({ type:"SET_PAGE", payload:"login" })} style={{ ...navB, position:"relative" }}>
          🛒{cartCount > 0 && <span style={{ background:"#EAB308", color:"#000", borderRadius:"50%", padding:"1px 5px", fontSize:10, fontWeight:800, marginLeft:3 }}>{cartCount}</span>}
        </button>
        {state.user ? (
          <>
            {state.user.role === "buyer" && <button onClick={() => dispatch({ type:"SET_PAGE", payload:"orders" })} style={navB}>📦</button>}
            {state.user.role === "seller" && (
              <>
                <button onClick={() => dispatch({ type:"SET_PAGE", payload:"seller-dashboard" })} style={navB}>📊</button>
                <button onClick={() => dispatch({ type:"SET_PAGE", payload:"add-product" })} style={navB}>➕</button>
              </>
            )}
            <button onClick={() => dispatch({ type:"SET_PAGE", payload:"inbox" })} style={{ ...navB, background: state.page==="inbox"||state.page==="messages" ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.15)" }}>
              💬{myConvos > 0 && <span style={{ background:"#EAB308", color:"#000", borderRadius:"50%", padding:"1px 5px", fontSize:10, fontWeight:800, marginLeft:3 }}>{myConvos}</span>}
            </button>
            <span style={{ color:"rgba(255,255,255,0.85)", fontSize:12 }}>👤 {state.user.name.split(" ")[0]}</span>
            <button onClick={() => dispatch({ type:"LOGOUT" })} style={{ ...navB, background:"#DC2626" }}>Logout</button>
          </>
        ) : (
          <button onClick={() => dispatch({ type:"SET_PAGE", payload:"login" })} style={{ background:"#EAB308", color:"#000", border:"none", borderRadius:8, padding:"7px 16px", cursor:"pointer", fontSize:13, fontWeight:800 }}>Login / Register</button>
        )}
      </div>
    </nav>
  );
}

// ─── RECENT LISTINGS — continuous auto-scrolling carousel ────────────────────
function RecentListingsCarousel({ state, dispatch, s }) {
  const recent = [...state.products].sort((a,b) => b.postedAt - a.postedAt).slice(0, 12);
  if (recent.length === 0) return null;
  // Duplicate the track so the CSS animation can loop seamlessly at -50%.
  const track = [...recent, ...recent];

  return (
    <div style={{ marginTop:30, background:s.card, borderRadius:16, padding:"18px 0 20px", boxShadow:s.shadow, overflow:"hidden" }}>
      <h3 style={{ color:s.text, fontWeight:800, marginBottom:14, fontSize:16, padding:"0 20px" }}>🔥 Recent Listings</h3>
      <style>{`
        @keyframes recentScroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        .recent-track {
          display: flex;
          gap: 16px;
          width: max-content;
          padding: 0 20px;
          animation: recentScroll 45s linear infinite;
        }
        .recent-track:hover { animation-play-state: paused; }
      `}</style>
      <div className="recent-track">
        {track.map((p, idx) => (
          <div
            key={`${p.id}-${idx}`}
            onClick={() => dispatch({ type:"VIEW_PRODUCT", payload:p.id })}
            style={{ flexShrink:0, width:170, cursor:"pointer" }}
          >
            <div style={{ position:"relative", background:`linear-gradient(135deg,${s.gLight},${s.yLight})`, borderRadius:14, height:130, display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden", marginBottom:8 }}>
              <ProductImg src={p.images[0]} fontSize={70} />
              <ConditionBadge condition={p.condition} s={s} />
            </div>
            <p style={{ color:s.text, fontWeight:700, fontSize:13, margin:"0 0 3px", lineHeight:1.3, overflow:"hidden", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", minHeight:34 }}>{p.name}</p>
            <p style={{ color:s.green, fontWeight:800, fontSize:15, margin:"0 0 4px" }}>₦{p.price.toLocaleString()}</p>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <span style={{ color:s.sub, fontSize:11 }}>★ {p.rating}</span>
              <span style={{ color:s.sub, fontSize:11 }}>📍 {p.city}</span>
            </div>
            <p style={{ color:s.sub, fontSize:10, margin:"2px 0 0" }}>{p.stock} in stock</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
function HomePage({ state, dispatch, s }) {
  const catKeys = Object.keys(categoryData);
  const rows = [];
  for (let i = 0; i < catKeys.length; i += 4) rows.push(catKeys.slice(i, i + 4));

  return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", paddingBottom:40 }}>
      {/* Hero */}
      <div style={{ background:"linear-gradient(135deg, #14532D 0%, #16A34A 60%, #EAB308 100%)", padding:"36px 20px 32px", textAlign:"center" }}>
        <h1 style={{ color:"#fff", fontWeight:900, fontSize:"clamp(22px, 5vw, 36px)", margin:"0 0 8px", lineHeight:1.2 }}>
          Buy & Sell Anything in Nigeria 🇳🇬
        </h1>
        <p style={{ color:"rgba(255,255,255,0.88)", fontSize:"clamp(13px, 2.5vw, 16px)", marginBottom:22 }}>
          Millions of listings · Chat & negotiate directly · Safe & easy
        </p>
        {/* Search */}
        <div style={{ maxWidth:560, margin:"0 auto 20px", display:"flex", gap:8 }}>
          <input
            placeholder="🔍  What are you looking for?"
            value={state.searchQuery}
            onChange={e => { dispatch({ type:"SET_FILTER", key:"searchQuery", value:e.target.value }); if(e.target.value) dispatch({ type:"SET_PAGE", payload:"products" }); }}
            style={{ flex:1, padding:"13px 16px", borderRadius:10, border:"none", fontSize:14, outline:"none", boxShadow:"0 2px 8px rgba(0,0,0,0.15)" }}
          />
          <button onClick={() => dispatch({ type:"SET_PAGE", payload:"products" })} style={{ background:"#EAB308", color:"#000", border:"none", borderRadius:10, padding:"0 20px", fontWeight:800, cursor:"pointer", fontSize:14 }}>Search</button>
        </div>
        {/* Location filter */}
        <div style={{ maxWidth:560, margin:"0 auto", display:"flex", gap:8, flexWrap:"wrap", justifyContent:"center" }}>
          <select value={state.filterState} onChange={e => { dispatch({ type:"SET_FILTER", key:"filterState", value:e.target.value }); dispatch({ type:"SET_FILTER", key:"filterCity", value:"" }); }}
            style={{ padding:"9px 12px", borderRadius:8, border:"none", fontSize:13, fontWeight:600, cursor:"pointer", minWidth:160, outline:"none" }}>
            <option value="">📍 All States</option>
            {NIGERIAN_STATES.map(st => <option key={st} value={st}>{st}</option>)}
          </select>
          {state.filterState && CITIES_BY_STATE[state.filterState] && (
            <select value={state.filterCity} onChange={e => dispatch({ type:"SET_FILTER", key:"filterCity", value:e.target.value })}
              style={{ padding:"9px 12px", borderRadius:8, border:"none", fontSize:13, fontWeight:600, cursor:"pointer", minWidth:150, outline:"none" }}>
              <option value="">🏙️ All Cities</option>
              {CITIES_BY_STATE[state.filterState].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
          {(state.filterState || state.filterCity) && (
            <button onClick={() => { dispatch({ type:"SET_FILTER", key:"filterState", value:"" }); dispatch({ type:"SET_FILTER", key:"filterCity", value:"" }); }}
              style={{ background:"rgba(255,255,255,0.2)", color:"#fff", border:"none", borderRadius:8, padding:"9px 14px", cursor:"pointer", fontSize:13, fontWeight:600 }}>✕ Clear</button>
          )}
        </div>
      </div>

      {/* Location badge */}
      {(state.filterState || state.filterCity) && (
        <div style={{ background:s.gLight, borderBottom:`1px solid ${s.border}`, padding:"10px 20px", textAlign:"center" }}>
          <span style={{ color:s.green, fontWeight:700, fontSize:14 }}>📍 Showing listings in: {[state.filterCity, state.filterState].filter(Boolean).join(", ")}</span>
        </div>
      )}

      <div style={{ maxWidth:1100, margin:"0 auto", padding:"0 14px" }}>
        <h2 style={{ color:s.text, fontWeight:800, fontSize:20, margin:"28px 0 16px" }}>Browse Categories</h2>
        {rows.map((row, ri) => (
          <div key={ri} style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:12, marginBottom:12 }}>
            {row.map(key => {
              const cat = categoryData[key];
              return (
                <button key={key} onClick={() => dispatch({ type:"GO_CATEGORY", payload:key })}
                  style={{ background:s.card, border:`1.5px solid ${s.border}`, borderRadius:16, padding:"18px 8px 14px", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:8, boxShadow:s.shadow, transition:"all 0.18s" }}
                  onMouseEnter={e => { e.currentTarget.style.transform="translateY(-3px)"; e.currentTarget.style.borderColor=cat.color; }}
                  onMouseLeave={e => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.borderColor=s.border; }}>
                  <img src={cat.icon} alt={key} style={{ width:40, height:40, objectFit:"contain" }} />
                  <span style={{ color:s.text, fontSize:12, fontWeight:700, textAlign:"center", lineHeight:1.3 }}>{key}</span>
                </button>
              );
            })}
          </div>
        ))}

        {/* Recent listings — continuous auto-scrolling carousel */}
        <RecentListingsCarousel state={state} dispatch={dispatch} s={s} />
      </div>
    </div>
  );
}

// ─── SUBCATEGORIES PAGE ───────────────────────────────────────────────────────
function SubcategoriesPage({ state, dispatch, s }) {
  const cat = categoryData[state.activeCategory];
  if (!cat) return null;

  const productCount = (sub) => state.products.filter(p => {
    const catMatch = p.category === state.activeCategory && p.subcategory === sub;
    const stateMatch = !state.filterState || p.state === state.filterState;
    const cityMatch = !state.filterCity || p.city === state.filterCity;
    return catMatch && stateMatch && cityMatch;
  }).length;

  return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", paddingBottom:40 }}>
      {/* Banner */}
      <div style={{ background:`linear-gradient(135deg, ${cat.color}DD, ${cat.color}88)`, padding:"28px 20px" }}>
        <button onClick={() => dispatch({ type:"SET_PAGE", payload:"home" })} style={{ background:"rgba(255,255,255,0.2)", border:"none", color:"#fff", borderRadius:8, padding:"6px 14px", cursor:"pointer", fontSize:13, marginBottom:14, fontWeight:600 }}>← Home</button>
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <img src={cat.icon} alt={state.activeCategory} style={{ width:56, height:56, objectFit:"contain" }} />
          <div>
            <h2 style={{ color:"#fff", fontWeight:900, fontSize:24, margin:0 }}>{state.activeCategory}</h2>
            <p style={{ color:"rgba(255,255,255,0.85)", margin:0, fontSize:14 }}>Choose a subcategory to browse listings</p>
          </div>
        </div>
      </div>
      <div style={{ maxWidth:900, margin:"24px auto", padding:"0 14px" }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(200px, 1fr))", gap:14 }}>
          {cat.subcategories.map(sub => {
            const count = productCount(sub);
            return (
              <button key={sub} onClick={() => dispatch({ type:"GO_SUBCATEGORY", payload:sub })}
                style={{ background:s.card, border:`1.5px solid ${s.border}`, borderRadius:14, padding:"18px 16px", cursor:"pointer", textAlign:"left", boxShadow:s.shadow, transition:"all 0.18s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor=cat.color; e.currentTarget.style.transform="translateY(-2px)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor=s.border; e.currentTarget.style.transform="translateY(0)"; }}>
                <p style={{ color:s.text, fontWeight:700, fontSize:15, margin:"0 0 6px" }}>{sub}</p>
                <p style={{ color:s.sub, fontSize:12, margin:0 }}>{count} listing{count !== 1 ? "s" : ""}{(state.filterState||state.filterCity) ? " near you" : ""}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── PRODUCTS LISTING PAGE ────────────────────────────────────────────────────
function ProductsPage({ state, dispatch, s }) {
  const isSearch = !!state.searchQuery;

  let products = state.products.filter(p => {
    const catMatch = !state.activeCategory || p.category === state.activeCategory;
    const subMatch = !state.activeSubcategory || p.subcategory === state.activeSubcategory;
    const stateMatch = !state.filterState || p.state === state.filterState;
    const cityMatch = !state.filterCity || p.city === state.filterCity;
    const searchMatch = !state.searchQuery || p.name.toLowerCase().includes(state.searchQuery.toLowerCase()) || p.category.toLowerCase().includes(state.searchQuery.toLowerCase());
    return catMatch && subMatch && stateMatch && cityMatch && searchMatch;
  });

  // sort
  products = [...products].sort((a, b) => {
    if (state.filterSort === "newest") return b.postedAt - a.postedAt;
    if (state.filterSort === "oldest") return a.postedAt - b.postedAt;
    if (state.filterSort === "price-asc") return a.price - b.price;
    if (state.filterSort === "price-desc") return b.price - a.price;
    if (state.filterSort === "rating") return b.rating - a.rating;
    return 0;
  });

  const backPage = state.activeSubcategory ? "subcategories" : "home";
  const backLabel = state.activeSubcategory ? state.activeSubcategory : "Home";

  return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", paddingBottom:40 }}>
      {/* Header bar */}
      <div style={{ background:s.card, borderBottom:`1px solid ${s.border}`, padding:"12px 16px", display:"flex", flexWrap:"wrap", gap:10, alignItems:"center", position:"sticky", top:58, zIndex:100 }}>
        {!isSearch && (
          <button onClick={() => dispatch({ type:"SET_PAGE", payload:backPage })} style={{ background:"none", border:"none", color:s.sub, cursor:"pointer", fontSize:13, fontWeight:600, padding:0 }}>
            ← {backLabel}
          </button>
        )}
        <div style={{ flex:1, minWidth:140 }}>
          <h3 style={{ color:s.text, fontWeight:800, margin:0, fontSize:15 }}>
            {isSearch ? `Search: "${state.searchQuery}"` : state.activeSubcategory || state.activeCategory || "All Products"}
          </h3>
          <p style={{ color:s.sub, margin:0, fontSize:12 }}>{products.length} listings{(state.filterState||state.filterCity) ? ` · 📍 ${[state.filterCity,state.filterState].filter(Boolean).join(", ")}` : ""}</p>
        </div>
        {/* Sort */}
        <select value={state.filterSort} onChange={e => dispatch({ type:"SET_FILTER", key:"filterSort", value:e.target.value })}
          style={{ ...iSt(s), width:"auto", marginBottom:0, fontSize:13, padding:"8px 12px" }}>
          <option value="newest">🕐 Newest First</option>
          <option value="oldest">🕑 Oldest First</option>
          <option value="price-asc">💰 Price: Low to High</option>
          <option value="price-desc">💰 Price: High to Low</option>
          <option value="rating">⭐ Top Rated</option>
        </select>
        {/* State filter */}
        <select value={state.filterState} onChange={e => { dispatch({ type:"SET_FILTER", key:"filterState", value:e.target.value }); dispatch({ type:"SET_FILTER", key:"filterCity", value:"" }); }}
          style={{ ...iSt(s), width:"auto", marginBottom:0, fontSize:13, padding:"8px 12px" }}>
          <option value="">📍 All States</option>
          {NIGERIAN_STATES.map(st => <option key={st} value={st}>{st}</option>)}
        </select>
        {state.filterState && CITIES_BY_STATE[state.filterState] && (
          <select value={state.filterCity} onChange={e => dispatch({ type:"SET_FILTER", key:"filterCity", value:e.target.value })}
            style={{ ...iSt(s), width:"auto", marginBottom:0, fontSize:13, padding:"8px 12px" }}>
            <option value="">🏙️ All Cities</option>
            {CITIES_BY_STATE[state.filterState].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        )}
      </div>

      <div style={{ maxWidth:1100, margin:"0 auto", padding:"18px 14px" }}>
        {products.length === 0 ? (
          <div style={{ textAlign:"center", padding:60, color:s.sub }}>
            <div style={{ fontSize:56 }}>🔍</div>
            <p style={{ fontWeight:700, fontSize:16, marginTop:12 }}>No listings found</p>
            <p style={{ fontSize:13 }}>Try a different location or clear your filters</p>
          </div>
        ) : (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(240px, 1fr))", gap:18 }}>
            {products.map(p => <ProductCard key={p.id} p={p} state={state} dispatch={dispatch} s={s} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function ProductCard({ p, state, dispatch, s }) {
  const inCart = state.cart.find(i => i.id === p.id);
  const diff = new Date().getTime() - p.postedAt;
  let timeAgo = '';
  if (diff < 3600000) {
    timeAgo = `${Math.floor(diff / 60000)} minutes ago`;
  } else if (diff < 86400000) {
    timeAgo = `${Math.floor(diff / 3600000)} hours ago`;
  } else {
    timeAgo = `${Math.floor(diff / 86400000)} days ago`;
  }
  return (
    <div
      onClick={() => dispatch({ type: "VIEW_PRODUCT", payload: p.id })}
      style={{
        background: inCart ? "rgba(22,163,74,0.08)" : s.card,
        border: `1px solid ${s.border}`,
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: s.shadow,
        cursor: "pointer",
      }}
    >
      <div style={{ position:"relative", background:`linear-gradient(135deg,${s.gLight},${s.yLight})`, height:175, display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden" }}>
        <ProductImg src={p.images[0]} fontSize={64} />
        <ConditionBadge condition={p.condition} s={s} />
      </div>
      <div style={{ padding:"14px 16px" }}>
        <p style={{ color:s.text, fontWeight:700, fontSize:14, margin:"0 0 5px", lineHeight:1.3, overflow:"hidden", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", minHeight:36 }}>{p.name}</p>
        <p style={{ color:s.green, fontWeight:800, fontSize:17, margin:"0 0 7px" }}>₦{p.price.toLocaleString()}</p>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
          <span style={{ color:s.sub, fontSize:11 }}>📍 {p.city}</span>
          <span style={{ color:s.sub, fontSize:11 }}>★ {p.rating}</span>
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ color:s.sub, fontSize:10 }}>{timeAgo}</span>
          <button
            onClick={(e) => { e.stopPropagation(); dispatch({ type:"ADD_TO_CART", payload:p }); dispatch({ type:"NOTIFY", payload:`${p.name} added to cart!` }); }}
            style={{ background: inCart ? s.gLight : s.green, color: inCart ? s.green : "#fff", border:"none", borderRadius:8, padding:"6px 11px", fontSize:11, fontWeight:700, cursor:"pointer" }}>
            {inCart ? "✓ In Cart" : "+ Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── PRODUCT DETAIL PAGE ──────────────────────────────────────────────────────
function ProductDetailPage({ state, dispatch, s }) {
  const p = state.products.find(pr => pr.id === state.activeProduct);
  const [imgIdx, setImgIdx] = useState(0);

  if (!p) return null;

  const now = new Date().getTime();
  const diff = now - p.postedAt;

  let timeAgo;

  if (diff < 3600000) {
    timeAgo = `${Math.floor(diff / 60000)} minutes ago`;
  } else if (diff < 86400000) {
    timeAgo = `${Math.floor(diff / 3600000)} hours ago`;
  } else {
    timeAgo = `${Math.floor(diff / 86400000)} days ago`;
  }

  const inCart = state.cart.find(i => i.id === p.id);
  const seller = state.users.find(u => u.id === p.sellerId);

  const handleChat = () => {
    if (!state.user) { dispatch({ type:"SET_PAGE", payload:"login" }); return; }
    if (!seller) return;
    dispatch({ type:"START_CONVO", payload:{ product:p, buyer:state.user, seller } });
  };
  return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", paddingBottom:40 }}>
      <div style={{ maxWidth:860, margin:"0 auto", padding:"16px 14px" }}>
        <button onClick={() => dispatch({ type:"SET_PAGE", payload:"products" })} style={{ background:"none", border:"none", color:s.sub, cursor:"pointer", fontSize:13, marginBottom:16, fontWeight:600 }}>← Back to listings</button>
        <div style={{ display:"flex", gap:24, flexWrap:"wrap" }}>
          {/* Images */}
          <div style={{ width:"100%", maxWidth:380, flexShrink:0 }}>
            <div style={{ position:"relative", background:`linear-gradient(135deg,${s.gLight},${s.yLight})`, borderRadius:18, height:260, display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden", marginBottom:10, boxShadow:s.shadow }}>
              <ProductImg src={p.images[imgIdx]} fontSize={100} />
              <ConditionBadge condition={p.condition} s={s} />
            </div>
            <div style={{ display:"flex", gap:8 }}>
              {p.images.map((img, i) => (
                <button key={i} onClick={() => setImgIdx(i)} style={{ background: imgIdx===i ? s.gLight : s.surface, border:`2px solid ${imgIdx===i ? s.green : s.border}`, borderRadius:10, width:56, height:56, cursor:"pointer", overflow:"hidden", display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <ProductImg src={img} fontSize={26} />
                </button>
              ))}
            </div>
          </div>
          {/* Info */}
          <div style={{ flex:1, minWidth:240 }}>
            <p style={{ color:s.sub, fontSize:12, marginBottom:4 }}>{p.category} › {p.subcategory}</p>
            <h2 style={{ color:s.text, fontWeight:900, fontSize:22, margin:"0 0 8px", lineHeight:1.3 }}>{p.name}</h2>
            <p style={{ color:s.green, fontWeight:900, fontSize:28, margin:"0 0 8px" }}>₦{p.price.toLocaleString()}</p>
            <div style={{ display:"flex", gap:12, flexWrap:"wrap", marginBottom:14 }}>
              {p.condition && (
                <span style={{ background: p.condition==="New" ? s.gLight : s.yLight, color: p.condition==="New" ? s.green : "#92400E", borderRadius:20, padding:"3px 12px", fontSize:12, fontWeight:700 }}>
                  {p.condition==="New" ? "✨ New" : "♻️ Used"}
                </span>
              )}
              <span style={{ background:s.gLight, color:s.green, borderRadius:20, padding:"3px 12px", fontSize:12, fontWeight:700 }}>★ {p.rating}</span>
              <span style={{ background:s.surface, color:s.sub, borderRadius:20, padding:"3px 12px", fontSize:12 }}>📍 {p.city}, {p.state}</span>
              <span style={{ background:s.surface, color:s.sub, borderRadius:20, padding:"3px 12px", fontSize:12 }}>🕐 {timeAgo}</span>
              <span style={{ background:s.surface, color:s.sub, borderRadius:20, padding:"3px 12px", fontSize:12 }}>📦 {p.stock} in stock</span>
            </div>
            <div style={{ background:s.surface, borderRadius:12, padding:"14px 16px", marginBottom:16 }}>
              <p style={{ color:s.text, fontWeight:700, margin:"0 0 6px", fontSize:14 }}>Description</p>
              <p style={{ color:s.sub, fontSize:14, margin:0, lineHeight:1.6 }}>{p.description}</p>
            </div>
            <div style={{ background:s.surface, borderRadius:12, padding:"12px 16px", marginBottom:16, display:"flex", alignItems:"center", gap:12 }}>
              <span style={{ fontSize:28 }}>🏪</span>
              <div>
                <p style={{ color:s.text, fontWeight:700, margin:0, fontSize:14 }}>{p.seller}</p>
                <p style={{ color:s.sub, fontSize:12, margin:0 }}>Verified Seller · {p.state}</p>
              </div>
            </div>
            <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
              <button onClick={() => { dispatch({ type:"ADD_TO_CART", payload:p }); dispatch({ type:"NOTIFY", payload:`${p.name} added to cart!` }); }}
                style={{ flex:1, background: inCart ? s.gLight : s.green, color: inCart ? s.green : "#fff", border:`2px solid ${s.green}`, borderRadius:12, padding:"13px 0", fontWeight:800, cursor:"pointer", fontSize:15 }}>
                {inCart ? "✓ Already in Cart" : "🛒 Add to Cart"}
              </button>
              <button onClick={handleChat} style={{ flex:1, background:"transparent", color:s.green, border:`2px solid ${s.green}`, borderRadius:12, padding:"13px 0", fontWeight:800, cursor:"pointer", fontSize:15 }}>
                💬 Chat & Negotiate
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────
function LoginPage({ state, dispatch, s }) {
  const [form, setForm] = useState({ username:"", password:"" });
  const [err, setErr] = useState("");
  const handleLogin = () => {
    const found = state.users.find(u => u.username === form.username && u.password === form.password);
    if (found) { dispatch({ type:"LOGIN", payload:found }); dispatch({ type:"NOTIFY", payload:`Welcome back, ${found.name.split(" ")[0]}!` }); }
    else setErr("Invalid username or password.");
  };
  return (
    <div style={{ minHeight:"calc(100vh - 58px)", background:s.bg, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ background:s.card, borderRadius:20, padding:36, width:"100%", maxWidth:420, boxShadow:s.shadow }}>
        <button onClick={() => dispatch({ type:"SET_PAGE", payload:"home" })} style={{ background:"none", border:"none", color:s.sub, cursor:"pointer", marginBottom:16, fontSize:13 }}>← Back to Home</button>
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <img src={aone1} alt="A-one logo" style={{ height:140, width:"auto", display:"inline-block" }} />
          <h2 style={{ color:s.green, fontWeight:900, fontSize:24, margin:"8px 0 4px" }}>Welcome Back</h2>
          <p style={{ color:s.sub, fontSize:13 }}>Login to buy, sell & message sellers</p>
        </div>
        <input placeholder="Username" value={form.username} onChange={e => setForm({...form,username:e.target.value})} style={iSt(s)} onKeyDown={e=>e.key==="Enter"&&handleLogin()} />
        <input type="password" placeholder="Password" value={form.password} onChange={e => setForm({...form,password:e.target.value})} style={iSt(s)} onKeyDown={e=>e.key==="Enter"&&handleLogin()} />
        {err && <p style={{ color:"#DC2626", fontSize:13, marginBottom:8 }}>{err}</p>}
        <button onClick={handleLogin} style={pBtn(s)}>Login</button>
        <div style={{ display:"flex", gap:10, marginTop:12 }}>
          <button onClick={() => dispatch({ type:"SET_PAGE", payload:"register-buyer" })} style={sBtn(s)}>Create Buyer Account</button>
          <button onClick={() => dispatch({ type:"SET_PAGE", payload:"register-seller" })} style={{ ...sBtn(s), borderColor:s.yellow, color:s.yellow }}>Register as Seller</button>
        </div>
        <p style={{ color:s.sub, fontSize:11, textAlign:"center", marginTop:14 }}>Demo: buyer1/pass123 · seller1/sell123</p>
      </div>
    </div>
  );
}

// ─── REGISTER PAGE ────────────────────────────────────────────────────────────
function RegisterPage({ state, dispatch, s, role }) {
  const [form, setForm] = useState({ username:"", password:"", name:"", email:"", storeName:"", storeDesc:"", state:"", city:"" });
  const [err, setErr] = useState("");
  const handle = () => {
    if (!form.username||!form.password||!form.name||!form.email) { setErr("Fill all required fields."); return; }
    if (state.users.find(u => u.username===form.username)) { setErr("Username taken."); return; }
    if (role==="seller"&&!form.storeName) { setErr("Store name required."); return; }
    const u = { id:Date.now(), ...form, role };
    dispatch({ type:"REGISTER_USER", payload:u });
    dispatch({ type:"LOGIN", payload:u });
    dispatch({ type:"NOTIFY", payload:"Account created! Welcome 🎉" });
  };
  return (
    <div style={{ minHeight:"calc(100vh - 58px)", background:s.bg, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
      <div style={{ background:s.card, borderRadius:20, padding:36, width:"100%", maxWidth:480, boxShadow:s.shadow }}>
        <button onClick={() => dispatch({ type:"SET_PAGE", payload:"login" })} style={{ background:"none", border:"none", color:s.sub, cursor:"pointer", marginBottom:16, fontSize:13 }}>← Back to Login</button>
        <h2 style={{ color:s.green, fontWeight:900, marginBottom:20 }}>{role==="seller" ? "🏪 Register as Seller" : "👤 Create Account"}</h2>
        {role==="seller" && (
          <>
            <input placeholder="Store Name *" value={form.storeName} onChange={e=>setForm({...form,storeName:e.target.value})} style={iSt(s)} />
            <textarea placeholder="Store Description" value={form.storeDesc} onChange={e=>setForm({...form,storeDesc:e.target.value})} style={{...iSt(s),height:65,resize:"vertical"}} />
          </>
        )}
        <input placeholder="Full Name *" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={iSt(s)} />
        <input placeholder="Email *" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} style={iSt(s)} />
        <input placeholder="Username *" value={form.username} onChange={e=>setForm({...form,username:e.target.value})} style={iSt(s)} />
        <input type="password" placeholder="Password *" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} style={iSt(s)} />
        <select value={form.state} onChange={e=>setForm({...form,state:e.target.value,city:""})} style={{...iSt(s),cursor:"pointer"}}>
          <option value="">📍 Select your state</option>
          {NIGERIAN_STATES.map(st=><option key={st} value={st}>{st}</option>)}
        </select>
        {form.state && CITIES_BY_STATE[form.state] && (
          <select value={form.city} onChange={e=>setForm({...form,city:e.target.value})} style={{...iSt(s),cursor:"pointer"}}>
            <option value="">🏙️ Select city</option>
            {CITIES_BY_STATE[form.state].map(c=><option key={c} value={c}>{c}</option>)}
          </select>
        )}
        {err && <p style={{ color:"#DC2626", fontSize:13 }}>{err}</p>}
        <button onClick={handle} style={pBtn(s)}>Create Account</button>
      </div>
    </div>
  );
}

// ─── CART PAGE ────────────────────────────────────────────────────────────────
function CartPage({ state, dispatch, s }) {
  const total = state.cart.reduce((sum,i)=>sum+i.price*i.qty,0);
  if (!state.user) return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:16 }}>
      <span style={{ fontSize:60 }}>🔒</span>
      <h3 style={{ color:s.text }}>Login to view your cart</h3>
      <button onClick={() => dispatch({ type:"SET_PAGE", payload:"login" })} style={{ ...pBtn(s), width:"auto", padding:"12px 28px" }}>Login / Register</button>
    </div>
  );
  if (state.cart.length === 0) return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:14 }}>
      <span style={{ fontSize:70 }}>🛒</span>
      <h2 style={{ color:s.text, fontWeight:800 }}>Your cart is empty</h2>
      <button onClick={() => dispatch({ type:"SET_PAGE", payload:"home" })} style={{ ...pBtn(s), width:"auto", padding:"12px 28px" }}>Browse Products</button>
    </div>
  );
  return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", padding:16 }}>
      <div style={{ maxWidth:820, margin:"0 auto" }}>
        <h2 style={{ color:s.text, fontWeight:800, marginBottom:18 }}>🛒 Your Cart ({state.cart.length})</h2>
        {state.cart.map(item => (
          <div key={item.id} style={{ background:s.card, borderRadius:14, padding:"14px 16px", marginBottom:10, display:"flex", alignItems:"center", gap:14, boxShadow:s.shadow }}>
            <div style={{ width:44, height:44, borderRadius:10, overflow:"hidden", background:`linear-gradient(135deg,${s.gLight},${s.yLight})`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <ProductImg src={item.images?.[0] || item.image} fontSize={26} />
            </div>
            <div style={{ flex:1 }}>
              <h4 style={{ color:s.text, fontWeight:700, margin:0, fontSize:14 }}>{item.name}</h4>
              <p style={{ color:s.sub, fontSize:12, margin:"2px 0" }}>{item.seller}</p>
              <p style={{ color:s.green, fontWeight:700, margin:0 }}>₦{item.price.toLocaleString()}</p>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:7 }}>
              <button onClick={()=>dispatch({type:"UPDATE_QTY",payload:{id:item.id,qty:item.qty-1}})} style={qBtn(s)}>−</button>
              <span style={{ color:s.text, fontWeight:700, minWidth:22, textAlign:"center" }}>{item.qty}</span>
              <button onClick={()=>dispatch({type:"UPDATE_QTY",payload:{id:item.id,qty:item.qty+1}})} style={qBtn(s)}>+</button>
            </div>
            <div style={{ textAlign:"right" }}>
              <p style={{ color:s.text, fontWeight:800, margin:0 }}>₦{(item.price*item.qty).toLocaleString()}</p>
              <button onClick={()=>dispatch({type:"REMOVE_FROM_CART",payload:item.id})} style={{ background:"none", border:"none", color:"#DC2626", cursor:"pointer", fontSize:12 }}>Remove</button>
            </div>
          </div>
        ))}
        <div style={{ background:s.card, borderRadius:14, padding:20, boxShadow:s.shadow }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}><span style={{ color:s.sub }}>Subtotal</span><span style={{ color:s.text, fontWeight:700 }}>₦{total.toLocaleString()}</span></div>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}><span style={{ color:s.sub }}>Delivery</span><span style={{ color:s.green, fontWeight:700 }}>FREE</span></div>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:19, fontWeight:800, marginBottom:16 }}><span style={{ color:s.text }}>Total</span><span style={{ color:s.green }}>₦{total.toLocaleString()}</span></div>
          <button onClick={()=>dispatch({type:"SET_PAGE",payload:"checkout"})} style={pBtn(s)}>Proceed to Checkout →</button>
        </div>
      </div>
    </div>
  );
}

// ─── CHECKOUT ─────────────────────────────────────────────────────────────────
function CheckoutPage({ state, dispatch, s }) {
  const [form, setForm] = useState({ address:"", city:"", phone:"", payment:"card" });
  const total = state.cart.reduce((sum,i)=>sum+i.price*i.qty,0);
  return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", padding:16 }}>
      <div style={{ maxWidth:640, margin:"0 auto" }}>
        <button onClick={()=>dispatch({type:"SET_PAGE",payload:"cart"})} style={{ background:"none", border:"none", color:s.sub, cursor:"pointer", marginBottom:16, fontSize:13 }}>← Back to Cart</button>
        <h2 style={{ color:s.text, fontWeight:800, marginBottom:18 }}>📦 Checkout</h2>
        <div style={{ background:s.card, borderRadius:14, padding:20, marginBottom:14, boxShadow:s.shadow }}>
          <h3 style={{ color:s.text, fontWeight:700, marginBottom:14 }}>Delivery Information</h3>
          <input placeholder="Full delivery address *" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} style={iSt(s)} />
          <input placeholder="City / State *" value={form.city} onChange={e=>setForm({...form,city:e.target.value})} style={iSt(s)} />
          <input placeholder="Phone number *" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} style={iSt(s)} />
        </div>
        <div style={{ background:s.card, borderRadius:14, padding:20, marginBottom:14, boxShadow:s.shadow }}>
          <h3 style={{ color:s.text, fontWeight:700, marginBottom:14 }}>Payment Method</h3>
          {[["card","💳 Debit/Credit Card"],["transfer","🏦 Bank Transfer"],["cod","💵 Pay on Delivery"]].map(([val,label])=>(
            <label key={val} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 14px", borderRadius:10, marginBottom:8, background:form.payment===val?s.gLight:s.surface, cursor:"pointer", border:`2px solid ${form.payment===val?s.green:s.border}` }}>
              <input type="radio" value={val} checked={form.payment===val} onChange={()=>setForm({...form,payment:val})} />
              <span style={{ color:s.text, fontWeight:600 }}>{label}</span>
            </label>
          ))}
        </div>
        <div style={{ background:s.card, borderRadius:14, padding:20, marginBottom:14, boxShadow:s.shadow }}>
          <h3 style={{ color:s.text, fontWeight:700, marginBottom:12 }}>Order Summary</h3>
          {state.cart.map(i=>(
            <div key={i.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:7, gap:8 }}>
              <span style={{ color:s.sub, fontSize:13, display:"flex", alignItems:"center", gap:6 }}>
                <span style={{ width:22, height:22, borderRadius:6, overflow:"hidden", display:"inline-flex", alignItems:"center", justifyContent:"center", background:s.surface }}>
                  <ProductImg src={i.images?.[0] || i.image} fontSize={14} />
                </span>
                {i.name} ×{i.qty}
              </span>
              <span style={{ color:s.text, fontWeight:700, fontSize:13 }}>₦{(i.price*i.qty).toLocaleString()}</span>
            </div>
          ))}
          <div style={{ borderTop:`1px solid ${s.border}`, marginTop:10, paddingTop:10, display:"flex", justifyContent:"space-between", fontSize:17, fontWeight:800 }}>
            <span style={{ color:s.text }}>Total</span><span style={{ color:s.green }}>₦{total.toLocaleString()}</span>
          </div>
        </div>
        <button onClick={()=>{ if(!form.address||!form.city||!form.phone){alert("Fill all delivery fields");return;} dispatch({type:"PLACE_ORDER",payload:{total}}); dispatch({type:"NOTIFY",payload:"Order placed! 🎉"}); }} style={{...pBtn(s),fontSize:16,padding:"14px 0"}}>
          ✅ Place Order — ₦{total.toLocaleString()}
        </button>
      </div>
    </div>
  );
}

// ─── ORDER SUCCESS ─────────────────────────────────────────────────────────────
function OrderSuccess({ dispatch, s }) {
  return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:14, padding:20 }}>
      <span style={{ fontSize:80 }}>🎉</span>
      <h2 style={{ color:s.green, fontWeight:900, fontSize:26 }}>Order Placed!</h2>
      <p style={{ color:s.sub, textAlign:"center", maxWidth:320 }}>Your order is confirmed. We'll notify you when it ships.</p>
      <div style={{ display:"flex", gap:10, flexWrap:"wrap", justifyContent:"center" }}>
        <button onClick={()=>dispatch({type:"SET_PAGE",payload:"orders"})} style={{...pBtn(s),width:"auto",padding:"12px 24px"}}>View Orders</button>
        <button onClick={()=>dispatch({type:"SET_PAGE",payload:"home"})} style={{...sBtn(s),width:"auto",padding:"12px 24px"}}>Continue Shopping</button>
      </div>
    </div>
  );
}

// ─── ORDERS PAGE ──────────────────────────────────────────────────────────────
function OrdersPage({ state, s }) {
  const mine = state.orders.filter(o=>o.user===state.user?.name);
  return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", padding:16 }}>
      <div style={{ maxWidth:820, margin:"0 auto" }}>
        <h2 style={{ color:s.text, fontWeight:800, marginBottom:18 }}>📦 My Orders</h2>
        {mine.length===0
          ? <div style={{ textAlign:"center", padding:60, color:s.sub }}><span style={{ fontSize:56 }}>📦</span><p style={{ marginTop:12 }}>No orders yet.</p></div>
          : mine.map(o=>(
            <div key={o.id} style={{ background:s.card, borderRadius:14, padding:18, marginBottom:14, boxShadow:s.shadow }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                <span style={{ color:s.sub, fontSize:12 }}>Order #{String(o.id).slice(-6)}</span>
                <span style={{ background:s.gLight, color:s.green, borderRadius:20, padding:"2px 12px", fontSize:12, fontWeight:700 }}>{o.status}</span>
              </div>
              {o.items.map(i=>(
                <div key={i.id} style={{ display:"flex", gap:10, marginBottom:8, alignItems:"center" }}>
                  <div style={{ width:36, height:36, borderRadius:8, overflow:"hidden", background:s.surface, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    <ProductImg src={i.images?.[0] || i.image} fontSize={20} />
                  </div>
                  <div style={{ flex:1 }}><p style={{ color:s.text, fontWeight:600, margin:0, fontSize:14 }}>{i.name}</p><p style={{ color:s.sub, fontSize:12, margin:0 }}>Qty: {i.qty}</p></div>
                  <span style={{ color:s.text, fontWeight:700 }}>₦{(i.price*i.qty).toLocaleString()}</span>
                </div>
              ))}
              <div style={{ borderTop:`1px solid ${s.border}`, paddingTop:8, display:"flex", justifyContent:"space-between" }}>
                <span style={{ color:s.sub, fontSize:12 }}>{o.date}</span>
                <span style={{ color:s.green, fontWeight:800 }}>₦{o.total.toLocaleString()}</span>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}

// ─── INBOX ────────────────────────────────────────────────────────────────────
function InboxPage({ state, dispatch, s }) {
  const mine = Object.values(state.conversations)
    .filter(c => state.user?.role==="buyer" ? c.buyerId===state.user.id : c.sellerId===state.user.id)
    .sort((a,b) => b.updatedAt - a.updatedAt);
  return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", padding:16 }}>
      <div style={{ maxWidth:680, margin:"0 auto" }}>
        <h2 style={{ color:s.text, fontWeight:800, marginBottom:6 }}>💬 Messages</h2>
        <p style={{ color:s.sub, fontSize:13, marginBottom:20 }}>Negotiate prices and chat with {state.user?.role==="buyer"?"sellers":"buyers"}</p>
        {mine.length===0
          ? <div style={{ textAlign:"center", padding:60, color:s.sub, background:s.card, borderRadius:16, boxShadow:s.shadow }}>
              <span style={{ fontSize:52 }}>💬</span>
              <p style={{ fontWeight:700, marginTop:12 }}>No conversations yet</p>
              <p style={{ fontSize:13 }}>{state.user?.role==="buyer" ? 'Tap "Chat & Negotiate" on any product' : "Buyers will message you about your products"}</p>
            </div>
          : mine.map(convo => {
              const other = state.user?.role==="buyer" ? convo.storeName : convo.buyerName;
              const prod = state.products.find(p=>p.id===convo.productId);
              return (
                <div key={convo.id} onClick={()=>dispatch({type:"OPEN_CHAT",payload:convo.id})}
                  style={{ background:s.card, borderRadius:14, padding:"14px 16px", marginBottom:10, cursor:"pointer", border:`1px solid ${s.border}`, boxShadow:s.shadow, display:"flex", alignItems:"center", gap:12 }}
                  onMouseEnter={e=>e.currentTarget.style.background=s.surface}
                  onMouseLeave={e=>e.currentTarget.style.background=s.card}>
                  <div style={{ background:`linear-gradient(135deg,${s.gLight},${s.yLight})`, width:48, height:48, borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden", flexShrink:0 }}>
                    <ProductImg src={prod?.images?.[0]} fontSize={24} />
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:2 }}>
                      <span style={{ color:s.text, fontWeight:700, fontSize:14 }}>{other}</span>
                      <span style={{ color:s.sub, fontSize:11 }}>{new Date(convo.updatedAt).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</span>
                    </div>
                    <p style={{ color:s.green, fontSize:12, fontWeight:600, margin:"0 0 2px" }}>{convo.productName}</p>
                    <p style={{ color:s.sub, fontSize:12, margin:0, overflow:"hidden", whiteSpace:"nowrap", textOverflow:"ellipsis" }}>{convo.lastMessage}</p>
                  </div>
                  <span style={{ color:s.sub, fontSize:18 }}>›</span>
                </div>
              );
            })
        }
      </div>
    </div>
  );
}

// ─── CHAT PAGE ────────────────────────────────────────────────────────────────
function ChatPage({ state, dispatch, s }) {
  const convo = state.conversations[state.activeChatId];
  const [text, setText] = useState("");
  const [showOffer, setShowOffer] = useState(false);
  const [offerAmt, setOfferAmt] = useState("");
  const bottomRef = useRef(null);
  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:"smooth"}); },[convo?.messages?.length]);
  if (!convo) return null;
  const isBuyer = state.user?.id === convo.buyerId;
  const other = isBuyer ? convo.storeName : convo.buyerName;
  const prod = state.products.find(p=>p.id===convo.productId);

  const send = () => {
    if (!text.trim()) return;
    const msg = { id:Date.now(), senderId:state.user.id, senderName:state.user.name, text:text.trim(), time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}), type:"text" };
    dispatch({ type:"SEND_MESSAGE", payload:{ convoId:convo.id, message:msg } });
    setText("");
  };
  const sendOffer = () => {
    const amt = Number(offerAmt);
    if (!amt||amt<=0) return;
    const msg = { id:Date.now(), senderId:state.user.id, senderName:state.user.name, text:`💰 Offer: ₦${amt.toLocaleString()}`, time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}), type:"offer", offer:{ amount:amt, status:"pending", fromSeller:!isBuyer } };
    dispatch({ type:"SEND_MESSAGE", payload:{ convoId:convo.id, message:msg } });
    setOfferAmt(""); setShowOffer(false);
    dispatch({ type:"NOTIFY", payload:`Offer of ₦${amt.toLocaleString()} sent!` });
  };
  const respond = (msgId, res) => {
    dispatch({ type:"RESPOND_OFFER", payload:{ convoId:convo.id, msgId, response:res } });
    dispatch({ type:"NOTIFY", payload: res==="accepted" ? "Offer accepted! 🎉" : "Offer declined." });
  };

  return (
    <div style={{ background:s.bg, height:"calc(100vh - 58px)", display:"flex", flexDirection:"column" }}>
      {/* Header */}
      <div style={{ background:s.card, borderBottom:`1px solid ${s.border}`, padding:"12px 16px", display:"flex", alignItems:"center", gap:12 }}>
        <button onClick={()=>dispatch({type:"SET_PAGE",payload:"inbox"})} style={{ background:"none", border:"none", color:s.sub, cursor:"pointer", fontSize:20, padding:0 }}>←</button>
        <div style={{ background:`linear-gradient(135deg,${s.gLight},${s.yLight})`, width:40, height:40, borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden" }}>
          <ProductImg src={prod?.images?.[0]} fontSize={20} />
        </div>
        <div style={{ flex:1 }}>
          <p style={{ color:s.text, fontWeight:700, margin:0, fontSize:14 }}>{other}</p>
          <p style={{ color:s.green, margin:0, fontSize:12, fontWeight:600 }}>{convo.productName}</p>
        </div>
        <div style={{ background:s.gLight, borderRadius:8, padding:"4px 10px", textAlign:"right" }}>
          <p style={{ color:s.sub, margin:0, fontSize:10 }}>Listed</p>
          <p style={{ color:s.green, margin:0, fontSize:13, fontWeight:800 }}>₦{convo.productPrice?.toLocaleString()}</p>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflowY:"auto", padding:"16px", display:"flex", flexDirection:"column", gap:10 }}>
        {convo.messages.length===0 && (
          <div style={{ textAlign:"center", padding:"40px 20px", color:s.sub }}>
            <span style={{ fontSize:44 }}>{prod?.images?.[0]||"📦"}</span>
            <p style={{ fontWeight:600, marginTop:10 }}>Start negotiating for {convo.productName}</p>
            <p style={{ fontSize:12 }}>Ask questions or make an offer below</p>
          </div>
        )}
        {convo.messages.map(msg => {
          const isMe = msg.senderId === state.user?.id;
          if (msg.type==="system") return (
            <div key={msg.id} style={{ textAlign:"center" }}>
              <span style={{ background:s.yLight, color:"#92400E", borderRadius:20, padding:"4px 14px", fontSize:12, fontWeight:600 }}>{msg.text}</span>
            </div>
          );
          if (msg.type==="offer") {
            const canRespond = !isMe && msg.offer.status==="pending";
            return (
              <div key={msg.id} style={{ display:"flex", justifyContent:isMe?"flex-end":"flex-start" }}>
                <div style={{ maxWidth:"78%", background:s.offerBg, border:`2px solid ${s.offerBd}`, borderRadius:16, padding:"14px 16px" }}>
                  <p style={{ color:"#1D4ED8", fontWeight:700, margin:"0 0 4px", fontSize:12 }}>{isMe?"Your offer":"Their offer"}</p>
                  <p style={{ color:s.text, fontWeight:900, fontSize:24, margin:"0 0 10px" }}>₦{msg.offer.amount.toLocaleString()}</p>
                  {msg.offer.status==="pending"
                    ? canRespond
                      ? <div style={{ display:"flex", gap:8 }}>
                          <button onClick={()=>respond(msg.id,"accepted")} style={{ flex:1, background:s.green, color:"#fff", border:"none", borderRadius:8, padding:"8px 0", fontWeight:700, cursor:"pointer" }}>✓ Accept</button>
                          <button onClick={()=>respond(msg.id,"declined")} style={{ flex:1, background:"#DC2626", color:"#fff", border:"none", borderRadius:8, padding:"8px 0", fontWeight:700, cursor:"pointer" }}>✕ Decline</button>
                        </div>
                      : <span style={{ background:s.yLight, color:"#92400E", borderRadius:20, padding:"3px 12px", fontSize:12, fontWeight:600 }}>⏳ Awaiting response</span>
                    : <span style={{ background:msg.offer.status==="accepted"?s.gLight:"#FEE2E2", color:msg.offer.status==="accepted"?s.green:"#DC2626", borderRadius:20, padding:"3px 12px", fontSize:12, fontWeight:600 }}>
                        {msg.offer.status==="accepted"?"✅ Accepted":"❌ Declined"}
                      </span>
                  }
                  <p style={{ color:s.sub, fontSize:10, margin:"8px 0 0", textAlign:"right" }}>{msg.time}</p>
                </div>
              </div>
            );
          }
          return (
            <div key={msg.id} style={{ display:"flex", justifyContent:isMe?"flex-end":"flex-start" }}>
              <div style={{ maxWidth:"72%" }}>
                {!isMe && <p style={{ color:s.sub, fontSize:11, margin:"0 0 3px 8px" }}>{msg.senderName?.split(" ")[0]}</p>}
                <div style={{ background:isMe?s.msgMe:s.msgThem, color:isMe?"#fff":s.text, borderRadius:isMe?"18px 18px 4px 18px":"18px 18px 18px 4px", padding:"10px 14px" }}>
                  <p style={{ margin:0, fontSize:14, lineHeight:1.5 }}>{msg.text}</p>
                </div>
                <p style={{ color:s.sub, fontSize:10, margin:"3px 8px 0", textAlign:isMe?"right":"left" }}>{msg.time}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Offer panel */}
      {showOffer && (
        <div style={{ background:s.card, borderTop:`1px solid ${s.border}`, padding:"14px 16px" }}>
          <p style={{ color:s.text, fontWeight:700, margin:"0 0 8px", fontSize:14 }}>💰 Make a Price Offer <span style={{ color:s.sub, fontWeight:400, fontSize:12 }}>Listed: ₦{convo.productPrice?.toLocaleString()}</span></p>
          <div style={{ display:"flex", gap:8 }}>
            <input type="number" placeholder="Your offer in ₦" value={offerAmt} onChange={e=>setOfferAmt(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendOffer()} style={{...iSt(s),flex:1,marginBottom:0}} />
            <button onClick={sendOffer} style={{ background:s.green, color:"#fff", border:"none", borderRadius:10, padding:"0 16px", fontWeight:700, cursor:"pointer" }}>Send</button>
            <button onClick={()=>setShowOffer(false)} style={{ background:s.surface, color:s.sub, border:`1px solid ${s.border}`, borderRadius:10, padding:"0 12px", cursor:"pointer" }}>✕</button>
          </div>
          <div style={{ display:"flex", gap:8, marginTop:8, flexWrap:"wrap" }}>
            {[0.9,0.85,0.8].map(pct=>{
              const amt = Math.round(convo.productPrice*pct/100)*100;
              return <button key={pct} onClick={()=>setOfferAmt(String(amt))} style={{ background:s.yLight, color:"#92400E", border:"none", borderRadius:8, padding:"5px 11px", cursor:"pointer", fontSize:12, fontWeight:600 }}>{Math.round(pct*100)}% — ₦{amt.toLocaleString()}</button>;
            })}
          </div>
        </div>
      )}

      {/* Input bar */}
      <div style={{ background:s.card, borderTop:`1px solid ${s.border}`, padding:"10px 14px", display:"flex", gap:8, alignItems:"center" }}>
        <button onClick={()=>setShowOffer(!showOffer)} title="Make offer" style={{ background:showOffer?s.yellow:s.yLight, color:showOffer?"#000":"#92400E", border:"none", borderRadius:10, width:42, height:42, cursor:"pointer", fontSize:18, flexShrink:0 }}>💰</button>
        <input value={text} onChange={e=>setText(e.target.value)} placeholder="Type a message..." onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&send()} style={{...iSt(s),flex:1,marginBottom:0,padding:"9px 13px"}} />
        <button onClick={send} disabled={!text.trim()} style={{ background:text.trim()?s.green:s.border, color:"#fff", border:"none", borderRadius:10, width:42, height:42, cursor:text.trim()?"pointer":"default", fontSize:18, flexShrink:0 }}>➤</button>
      </div>
    </div>
  );
}

// ─── SELLER DASHBOARD ─────────────────────────────────────────────────────────
function SellerDashboard({ state, dispatch, s }) {
  const myProducts = state.products.filter(p => p.seller===state.user?.storeName);
  const totalRevenue = state.orders.reduce((sum,o)=>sum+o.total,0);
  const myConvos = Object.values(state.conversations).filter(c=>c.sellerId===state.user?.id);
  return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", padding:16 }}>
      <div style={{ maxWidth:1000, margin:"0 auto" }}>
        <div style={{ background:"linear-gradient(135deg,#16A34A,#14532D)", borderRadius:18, padding:"20px 24px", marginBottom:20 }}>
          <h2 style={{ color:"#EAB308", fontWeight:900, fontSize:22, margin:0 }}>🏪 {state.user?.storeName||"My Store"}</h2>
          <p style={{ color:"rgba(255,255,255,0.8)", fontSize:13, margin:"4px 0 0" }}>{state.user?.storeDesc||"Seller Dashboard"}</p>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))", gap:12, marginBottom:22 }}>
          {[
            { label:"Products", value:myProducts.length, icon:"📦", color:s.green },
            { label:"Orders", value:state.orders.length, icon:"🛒", color:"#7C3AED" },
            { label:"Revenue", value:`₦${totalRevenue.toLocaleString()}`, icon:"💰", color:"#D97706" },
            { label:"Messages", value:myConvos.length, icon:"💬", color:"#0891B2", click:()=>dispatch({type:"SET_PAGE",payload:"inbox"}) },
          ].map(stat=>(
            <div key={stat.label} onClick={stat.click} style={{ background:s.card, borderRadius:14, padding:16, boxShadow:s.shadow, textAlign:"center", cursor:stat.click?"pointer":"default" }}>
              <span style={{ fontSize:26 }}>{stat.icon}</span>
              <p style={{ color:stat.color, fontWeight:900, fontSize:20, margin:"6px 0 2px" }}>{stat.value}</p>
              <p style={{ color:s.sub, fontSize:12, margin:0 }}>{stat.label}</p>
            </div>
          ))}
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
          <h3 style={{ color:s.text, fontWeight:800 }}>My Listings</h3>
          <button onClick={()=>dispatch({type:"SET_PAGE",payload:"add-product"})} style={{ background:s.green, color:"#fff", border:"none", borderRadius:10, padding:"8px 16px", cursor:"pointer", fontWeight:700 }}>+ Add Product</button>
        </div>
        {myProducts.length===0
          ? <div style={{ textAlign:"center", padding:48, color:s.sub, background:s.card, borderRadius:14 }}><span style={{ fontSize:44 }}>📦</span><p>No products yet.</p><button onClick={()=>dispatch({type:"SET_PAGE",payload:"add-product"})} style={pBtn(s)}>Add Product</button></div>
          : <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(190px,1fr))", gap:14 }}>
              {myProducts.map(p=>(
                <div key={p.id} style={{ background:s.card, borderRadius:14, padding:14, boxShadow:s.shadow }}>
                  <div style={{ position:"relative", background:`linear-gradient(135deg,${s.gLight},${s.yLight})`, borderRadius:10, height:100, display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden", marginBottom:10 }}>
                    <ProductImg src={p.images[0]} fontSize={46} />
                    <ConditionBadge condition={p.condition} s={s} />
                  </div>
                  <p style={{ color:s.text, fontWeight:700, margin:"0 0 4px", fontSize:14 }}>{p.name}</p>
                  <p style={{ color:s.green, fontWeight:800, margin:0 }}>₦{p.price.toLocaleString()}</p>
                  <p style={{ color:s.sub, fontSize:11, margin:"2px 0 0" }}>{p.subcategory} · {p.city}</p>
                </div>
              ))}
            </div>
        }
        {myConvos.length>0 && (
          <div style={{ marginTop:26 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <h3 style={{ color:s.text, fontWeight:800 }}>Recent Messages</h3>
              <button onClick={()=>dispatch({type:"SET_PAGE",payload:"inbox"})} style={{ background:"none", border:"none", color:s.green, cursor:"pointer", fontWeight:700, fontSize:13 }}>View All →</button>
            </div>
            {myConvos.slice(0,3).map(convo=>(
              <div key={convo.id} onClick={()=>dispatch({type:"OPEN_CHAT",payload:convo.id})} style={{ background:s.card, borderRadius:12, padding:"12px 14px", marginBottom:8, cursor:"pointer", border:`1px solid ${s.border}`, display:"flex", gap:10, alignItems:"center" }}>
                <span style={{ width:22, height:22, borderRadius:6, overflow:"hidden", display:"inline-flex", alignItems:"center", justifyContent:"center" }}>
                  <ProductImg src={state.products.find(p=>p.id===convo.productId)?.images?.[0]} fontSize={18} />
                </span>
                <div style={{ flex:1 }}><p style={{ color:s.text, fontWeight:700, margin:0, fontSize:13 }}>{convo.buyerName}</p><p style={{ color:s.sub, fontSize:12, margin:0 }}>{convo.lastMessage}</p></div>
                <span style={{ color:s.sub }}>›</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ADD PRODUCT ──────────────────────────────────────────────────────────────
function AddProductPage({ state, dispatch, s }) {
  const [step, setStep] = useState(1); // 1=details, 2=images
  const [form, setForm] = useState({ name:"", price:"", category:Object.keys(categoryData)[0], subcategory:"", description:"", stock:"", state:"", city:"", condition:"" });
  const [images, setImages] = useState([]);   // base64 previews shown in the UI
  const [files, setFiles] = useState([]);     // matching real File objects, uploaded on publish
  const [uploading, setUploading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const fileInputRef = useRef(null);
  const subcats = categoryData[form.category]?.subcategories || [];

  const handleFiles = async (fileList) => {
    const picked = Array.from(fileList).filter(f => f.type.startsWith("image/"));
    if (picked.length === 0) return;
    const room = 6 - images.length;
    if (room <= 0) return;
    const toAdd = picked.slice(0, room);
    setUploading(true);
    try {
      const previews = await Promise.all(toAdd.map(fileToBase64));
      setImages(prev => [...prev, ...previews]);
      setFiles(prev => [...prev, ...toAdd]);
    } catch (err) {
      console.error(err);
      dispatch({ type:"NOTIFY", payload:"Couldn't read one of those photos, try again." });
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (i) => {
    setImages(prev => prev.filter((_,idx)=>idx!==i));
    setFiles(prev => prev.filter((_,idx)=>idx!==i));
  };

  const submit = async () => {
    if (images.length < 2) { alert("Please add at least 2 real photos of your product to proceed."); return; }
    if (!form.name||!form.price||!form.stock||!form.subcategory) { alert("Fill all required fields."); return; }
    if (!form.condition) { alert("Please specify if the item is New or Used."); return; }
    if (!state.user) { alert("You need to be logged in to publish a listing."); return; }

    setPublishing(true);
    try {
      // 1. Upload each real photo to the product-images bucket, collecting public URLs.
      const uploadedUrls = [];
      for (const file of files) {
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
        const path = `${state.user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: upErr } = await supabase.storage.from("product-images").upload(path, file);
        if (upErr) throw upErr;
        const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(path);
        uploadedUrls.push(urlData.publicUrl);
      }

      // 2. Insert the new product row into Supabase.
      const row = {
        name: form.name,
        price: Number(form.price),
        category: form.category,
        subcategory: form.subcategory,
        description: form.description || "No description provided.",
        stock: Number(form.stock),
        state: form.state,
        city: form.city,
        condition: form.condition, // "New" or "Used" — requires a `condition` text column in Supabase
        seller: state.user.storeName || state.user.name,
        seller_id: state.user.id,
        image: uploadedUrls[0] || null,
        images: uploadedUrls,
        rating: 5,
      };
      const { data: inserted, error: insErr } = await supabase.from("products").insert(row).select().single();
      if (insErr) throw insErr;

      // 3. Reflect the newly created listing in local state immediately.
      const newProduct = {
        id: inserted.id,
        name: inserted.name,
        price: inserted.price,
        category: inserted.category,
        subcategory: inserted.subcategory,
        seller: inserted.seller,
        sellerId: inserted.seller_id,
        images: (inserted.images && inserted.images.length > 0) ? inserted.images : (inserted.image ? [inserted.image] : []),
        rating: inserted.rating ?? 5,
        stock: inserted.stock,
        state: inserted.state,
        city: inserted.city,
        condition: inserted.condition,
        description: inserted.description,
        postedAt: inserted.created_at ? new Date(inserted.created_at).getTime() : Date.now(),
      };
      dispatch({ type:"ADD_PRODUCT", payload:newProduct });
      dispatch({ type:"NOTIFY", payload:`${form.name} listed successfully!` });
      dispatch({ type:"SET_PAGE", payload:"seller-dashboard" });
    } catch (err) {
      console.error(err);
      dispatch({ type:"NOTIFY", payload:"Something went wrong publishing your listing. Please try again." });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div style={{ background:s.bg, minHeight:"calc(100vh - 58px)", padding:16, paddingBottom:40 }}>
      <div style={{ maxWidth:580, margin:"0 auto" }}>
        <button onClick={()=>dispatch({type:"SET_PAGE",payload:"seller-dashboard"})} style={{ background:"none", border:"none", color:s.sub, cursor:"pointer", marginBottom:14, fontSize:13 }}>← Back</button>
        <h2 style={{ color:s.text, fontWeight:800, marginBottom:4 }}>➕ List a Product</h2>
        <p style={{ color:s.sub, fontSize:13, marginBottom:20 }}>Minimum 2 real photos required before listing can be published</p>

        {/* Step tabs */}
        <div style={{ display:"flex", gap:8, marginBottom:20 }}>
          {[["1","Product Details"],["2","Photos & Publish"]].map(([n,label])=>(
            <button key={n} onClick={()=>setStep(Number(n))} style={{ flex:1, background:step===Number(n)?s.green:s.surface, color:step===Number(n)?"#fff":s.sub, border:`2px solid ${step===Number(n)?s.green:s.border}`, borderRadius:10, padding:"9px 0", fontWeight:700, cursor:"pointer", fontSize:13 }}>
              {n}. {label}
            </button>
          ))}
        </div>

        <div style={{ background:s.card, borderRadius:16, padding:24, boxShadow:s.shadow }}>
          {step===1 && (
            <>
              <input placeholder="Product Name *" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={iSt(s)} />
              <textarea placeholder="Product Description *" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} style={{...iSt(s),height:80,resize:"vertical"}} />
              <input type="number" placeholder="Price in ₦ *" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} style={iSt(s)} />
              <input type="number" placeholder="Stock quantity *" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})} style={iSt(s)} />

              {/* Condition toggle — New / Used */}
              <p style={{ color:s.text, fontWeight:700, fontSize:13, margin:"0 0 8px" }}>Item Condition *</p>
              <div style={{ display:"flex", gap:10, marginBottom:12 }}>
                {["New","Used"].map(opt => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setForm({...form, condition:opt})}
                    style={{
                      flex:1,
                      background: form.condition===opt ? (opt==="New" ? s.green : "#D97706") : s.surface,
                      color: form.condition===opt ? "#fff" : s.sub,
                      border:`2px solid ${form.condition===opt ? (opt==="New" ? s.green : "#D97706") : s.border}`,
                      borderRadius:10, padding:"11px 0", fontWeight:700, fontSize:14, cursor:"pointer",
                    }}
                  >
                    {opt==="New" ? "✨ New" : "♻️ Used"}
                  </button>
                ))}
              </div>

              <select value={form.category} onChange={e=>setForm({...form,category:e.target.value,subcategory:""})} style={{...iSt(s),cursor:"pointer"}}>
                {Object.keys(categoryData).map(k=><option key={k} value={k}>{k}</option>)}
              </select>
              <select value={form.subcategory} onChange={e=>setForm({...form,subcategory:e.target.value})} style={{...iSt(s),cursor:"pointer"}}>
                <option value="">Select subcategory *</option>
                {subcats.map(sc=><option key={sc} value={sc}>{sc}</option>)}
              </select>
              <select value={form.state} onChange={e=>setForm({...form,state:e.target.value,city:""})} style={{...iSt(s),cursor:"pointer"}}>
                <option value="">📍 Product location (state) *</option>
                {NIGERIAN_STATES.map(st=><option key={st} value={st}>{st}</option>)}
              </select>
              {form.state && CITIES_BY_STATE[form.state] && (
                <select value={form.city} onChange={e=>setForm({...form,city:e.target.value})} style={{...iSt(s),cursor:"pointer"}}>
                  <option value="">🏙️ City *</option>
                  {CITIES_BY_STATE[form.state].map(c=><option key={c} value={c}>{c}</option>)}
                </select>
              )}
              <button onClick={()=>setStep(2)} style={pBtn(s)}>Next: Add Photos →</button>
            </>
          )}
          {step===2 && (
            <>
              <div style={{ marginBottom:16 }}>
                <p style={{ color:s.text, fontWeight:700, margin:"0 0 6px", fontSize:14 }}>Product Photos ({images.length}/6) <span style={{ color:images.length<2?"#DC2626":s.green, fontWeight:800 }}>{images.length<2?"— need at least 2":"✓"}</span></p>
                {images.length > 0 ? (
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:12 }}>
                    {images.map((img,i)=>(
                      <div key={i} style={{ position:"relative" }}>
                        <div style={{ background:s.surface, borderRadius:12, width:72, height:72, overflow:"hidden", display:"flex", alignItems:"center", justifyContent:"center", border:`2px solid ${i===0?s.green:s.border}` }}>
                          <img src={img} alt="" style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                        </div>
                        {i===0 && <span style={{ position:"absolute", bottom:-6, left:"50%", transform:"translateX(-50%)", background:s.green, color:"#fff", borderRadius:20, padding:"1px 7px", fontSize:9, fontWeight:700, whiteSpace:"nowrap" }}>MAIN</span>}
                        <button onClick={()=>removeImage(i)} disabled={publishing} style={{ position:"absolute", top:-6, right:-6, background:"#DC2626", color:"#fff", border:"none", borderRadius:"50%", width:20, height:20, cursor:"pointer", fontSize:12, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800 }}>×</button>
                      </div>
                    ))}
                  </div>
                ) : <div style={{ background:s.surface, borderRadius:12, padding:20, textAlign:"center", color:s.sub, fontSize:13, marginBottom:12 }}>No photos uploaded yet. Add real photos of your product below.</div>}
                <p style={{ color:s.sub, fontSize:12, margin:"0 0 10px" }}>First photo will be the main cover image on your advert</p>
              </div>

              {/* Real upload */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                capture="environment"
                style={{ display:"none" }}
                onChange={(e) => { handleFiles(e.target.files); e.target.value = ""; }}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={images.length >= 6 || uploading || publishing}
                style={{
                  display:"flex", alignItems:"center", justifyContent:"center", gap:8, width:"100%",
                  background: images.length >= 6 ? s.surface : s.gLight,
                  color: images.length >= 6 ? s.sub : s.green,
                  border:`2px dashed ${images.length >= 6 ? s.border : s.green}`,
                  borderRadius:12, padding:"18px 0", fontWeight:700, fontSize:14, marginBottom:20,
                  cursor: images.length >= 6 ? "not-allowed" : "pointer",
                }}>
                📷 {uploading ? "Reading photos…" : images.length >= 6 ? "Maximum 6 photos reached" : "Upload Photos from Device / Camera"}
              </button>

              <div style={{ display:"flex", gap:10 }}>
                <button onClick={()=>setStep(1)} disabled={publishing} style={{...sBtn(s),flex:1}}>← Back</button>
                <button
                  onClick={submit}
                  disabled={images.length<2 || publishing}
                  style={{ flex:2, background: images.length>=2 && !publishing ? s.green : "#9CA3AF", color:"#fff", border:"none", borderRadius:12, padding:"13px 0", fontWeight:800, fontSize:15, cursor: images.length>=2 && !publishing ? "pointer" : "not-allowed" }}>
                  {publishing ? "Publishing…" : images.length>=2 ? "🚀 Publish Listing" : `Need ${2-images.length} more photo${2-images.length!==1?"s":""}`}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const s = getS(state.darkMode);

  // Load real listings from Supabase on startup and merge them into state,
  // newest first, ahead of the local demo catalogue.
  useEffect(() => {
    let cancelled = false;
    supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) { console.error("Failed to load products from Supabase:", error); return; }
        if (cancelled || !data) return;
        const mapped = data.map(row => ({
          id: row.id,
          name: row.name,
          price: row.price,
          category: row.category,
          subcategory: row.subcategory,
          seller: row.seller,
          sellerId: row.seller_id,
          images: (row.images && row.images.length > 0) ? row.images : (row.image ? [row.image] : []),
          rating: row.rating ?? 5,
          stock: row.stock,
          state: row.state,
          city: row.city,
          condition: row.condition,
          description: row.description,
          postedAt: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
        }));
        dispatch({ type: "SET_REMOTE_PRODUCTS", payload: mapped });
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    document.body.style.background = s.bg;
    document.body.style.margin = "0";
    document.body.style.fontFamily = "'Segoe UI', system-ui, -apple-system, sans-serif";
  }, [state.darkMode, s.bg]);

  const page = () => {
    switch (state.page) {
      case "home":             return <HomePage state={state} dispatch={dispatch} s={s} />;
      case "login":            return <LoginPage state={state} dispatch={dispatch} s={s} />;
      case "register-buyer":   return <RegisterPage state={state} dispatch={dispatch} s={s} role="buyer" />;
      case "register-seller":  return <RegisterPage state={state} dispatch={dispatch} s={s} role="seller" />;
      case "subcategories":    return <SubcategoriesPage state={state} dispatch={dispatch} s={s} />;
      case "products":         return <ProductsPage state={state} dispatch={dispatch} s={s} />;
      case "product-detail":   return <ProductDetailPage state={state} dispatch={dispatch} s={s} />;
      case "cart":             return <CartPage state={state} dispatch={dispatch} s={s} />;
      case "checkout":         return <CheckoutPage state={state} dispatch={dispatch} s={s} />;
      case "order-success":    return <OrderSuccess dispatch={dispatch} s={s} />;
      case "orders":           return <OrdersPage state={state} s={s} />;
      case "inbox":            return <InboxPage state={state} dispatch={dispatch} s={s} />;
      case "messages":         return <ChatPage state={state} dispatch={dispatch} s={s} />;
      case "seller-dashboard": return <SellerDashboard state={state} dispatch={dispatch} s={s} />;
      case "add-product":      return <AddProductPage state={state} dispatch={dispatch} s={s} />;
      default:                 return <HomePage state={state} dispatch={dispatch} s={s} />;
    }
  };

  return (
    <div style={{ background:s.bg, minHeight:"100vh" }}>
      {state.notification && <Toast msg={state.notification} onClose={()=>dispatch({type:"CLEAR_NOTIFY"})} />}
      <Topbar state={state} dispatch={dispatch} s={s} />
      {page()}
    </div>
  );
}