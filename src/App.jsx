// ─────────────────────────────────────────────────────────────────────────────
//  CampusBites — College Canteen App with Firebase Authentication
//  Install dependencies first:
//    npm install firebase
//
//  Make sure firebaseConfig.js is in the same folder and filled in!
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "./firebaseConfig";

// ─── DATA ────────────────────────────────────────────────────────────────────
const INITIAL_MENU = [
  { id:1,  name:"Masala Dosa",          category:"Breakfast", price:45,  desc:"Crispy rice crepe with spiced potato filling & chutneys", emoji:"🫓", available:true },
  { id:2,  name:"Idli Sambar",          category:"Breakfast", price:30,  desc:"Steamed rice cakes with lentil soup & coconut chutney",   emoji:"🍚", available:true },
  { id:3,  name:"Poha",                 category:"Breakfast", price:25,  desc:"Flattened rice with onions, mustard seeds & lemon",        emoji:"🥘", available:true },
  { id:4,  name:"Veg Thali",            category:"Lunch",     price:80,  desc:"Rice, dal, sabzi, roti, salad & pickle",                   emoji:"🍛", available:true },
  { id:5,  name:"Chicken Biryani",      category:"Lunch",     price:110, desc:"Aromatic basmati rice with tender chicken & spices",       emoji:"🍗", available:true },
  { id:6,  name:"Paneer Butter Masala", category:"Lunch",     price:90,  desc:"Cottage cheese in rich tomato-cream gravy",               emoji:"🧀", available:true },
  { id:7,  name:"Vada Pav",             category:"Snacks",    price:20,  desc:"Spiced potato fritter in a soft bun with chutneys",       emoji:"🍔", available:true },
  { id:8,  name:"Samosa",               category:"Snacks",    price:15,  desc:"Crispy pastry with spiced peas & potato filling",          emoji:"🥟", available:true },
  { id:9,  name:"Maggi Noodles",        category:"Snacks",    price:35,  desc:"Classic instant noodles with masala & veggies",           emoji:"🍜", available:true },
  { id:10, name:"Cutting Chai",         category:"Beverages", price:10,  desc:"Strong spiced half-cup tea, Mumbai style",                emoji:"☕", available:true },
  { id:11, name:"Lassi",                category:"Beverages", price:30,  desc:"Chilled blended yogurt, sweet or salted",                 emoji:"🥛", available:true },
  { id:12, name:"Cold Coffee",          category:"Beverages", price:45,  desc:"Blended iced coffee with milk & sugar",                   emoji:"🧋", available:true },
];

const CATEGORIES = ["All","Breakfast","Lunch","Snacks","Beverages"];

// ─── Admin emails — add your admin email(s) here ─────────────────────────────
const ADMIN_EMAILS = ["admin@canteen.com"];

let orderCounter = 1000;

// ─── FIREBASE ERROR MESSAGES ──────────────────────────────────────────────────
const friendlyError = (code) => {
  const map = {
    "auth/email-already-in-use":    "This email is already registered.",
    "auth/invalid-email":           "Please enter a valid email address.",
    "auth/weak-password":           "Password must be at least 6 characters.",
    "auth/user-not-found":          "No account found with this email.",
    "auth/wrong-password":          "Incorrect password. Try again.",
    "auth/too-many-requests":       "Too many attempts. Please try again later.",
    "auth/network-request-failed":  "Network error. Check your connection.",
    "auth/invalid-credential":      "Incorrect email or password.",
  };
  return map[code] || "Something went wrong. Please try again.";
};

// ─── STYLES ──────────────────────────────────────────────────────────────────
const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,600;0,9..144,800;1,9..144,300&family=DM+Sans:wght@300;400;500;600&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
body{background:#0f0e0c;color:#f0ead6;font-family:'DM Sans',sans-serif;min-height:100vh;}
input,button{font-family:'DM Sans',sans-serif;}

/* ── AUTH ── */
.auth-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f0e0c;position:relative;overflow:hidden;}
.glow{position:absolute;border-radius:50%;pointer-events:none;}
.ga{width:700px;height:700px;top:-250px;left:-150px;background:radial-gradient(circle,rgba(232,197,71,.07) 0%,transparent 70%);}
.gb{width:500px;height:500px;bottom:-100px;right:-100px;background:radial-gradient(circle,rgba(232,197,71,.05) 0%,transparent 70%);}
.auth-box{background:#1a1916;border:1px solid #2e2c26;border-radius:20px;padding:2.5rem;width:100%;max-width:430px;position:relative;z-index:1;box-shadow:0 24px 80px rgba(0,0,0,.55);}
.auth-logo{font-family:'Fraunces',serif;font-size:1.9rem;font-weight:800;color:#e8c547;margin-bottom:.25rem;}
.auth-logo span{color:#f0ead6;}
.auth-sub{font-size:.82rem;color:#8a8272;margin-bottom:2rem;}
.auth-tabs{display:flex;background:#222118;border:1px solid #2e2c26;border-radius:10px;padding:4px;margin-bottom:1.8rem;}
.at{flex:1;border:none;background:none;color:#8a8272;padding:.5rem;border-radius:7px;cursor:pointer;font-size:.88rem;font-weight:500;transition:all .2s;}
.at.on{background:#e8c547;color:#0f0e0c;font-weight:700;}
.fgroup{display:flex;flex-direction:column;gap:.4rem;margin-bottom:1rem;}
.flabel{font-size:.78rem;color:#8a8272;font-weight:500;letter-spacing:.03em;}
.finput{background:#222118;border:1px solid #2e2c26;color:#f0ead6;padding:.7rem 1rem;border-radius:10px;font-size:.92rem;transition:border-color .2s;width:100%;}
.finput:focus{outline:none;border-color:#e8c547;}
.finput::placeholder{color:#4a4840;}
.finput.err{border-color:#e85447;}
.ferr{font-size:.74rem;color:#e85447;margin-top:.15rem;}
.abtn{background:#e8c547;color:#0f0e0c;border:none;padding:.85rem;border-radius:10px;font-size:.95rem;font-weight:700;cursor:pointer;transition:all .2s;width:100%;margin-top:.3rem;}
.abtn:hover{background:#c9a82e;transform:translateY(-1px);}
.abtn:disabled{opacity:.5;cursor:not-allowed;transform:none;}
.divider{display:flex;align-items:center;gap:1rem;color:#8a8272;font-size:.78rem;margin:.8rem 0;}
.divider::before,.divider::after{content:'';flex:1;height:1px;background:#2e2c26;}
.ghost-btn{background:none;border:1px solid #2e2c26;color:#8a8272;padding:.7rem;border-radius:10px;font-size:.88rem;cursor:pointer;transition:all .2s;width:100%;}
.ghost-btn:hover{border-color:#e8c547;color:#f0ead6;}
.alert-err{background:rgba(232,84,71,.12);border:1px solid rgba(232,84,71,.3);color:#e85447;padding:.65rem 1rem;border-radius:8px;font-size:.82rem;margin-bottom:1rem;}
.alert-ok{background:rgba(74,222,128,.1);border:1px solid rgba(74,222,128,.25);color:#4ade80;padding:.65rem 1rem;border-radius:8px;font-size:.82rem;margin-bottom:1rem;}
.forgot-link{background:none;border:none;color:#8a8272;cursor:pointer;font-size:.8rem;text-align:right;display:block;margin-top:.3rem;width:100%;}
.forgot-link:hover{color:#e8c547;}
.admin-pill{display:inline-flex;align-items:center;gap:.4rem;background:rgba(232,197,71,.1);border:1px solid rgba(232,197,71,.25);color:#e8c547;padding:.3rem .8rem;border-radius:100px;font-size:.75rem;font-weight:600;margin-bottom:1.5rem;}
.firebase-badge{display:flex;align-items:center;gap:.5rem;background:rgba(255,150,30,.08);border:1px solid rgba(255,150,30,.2);color:#ff961e;padding:.5rem .9rem;border-radius:8px;font-size:.78rem;font-weight:500;margin-bottom:1.5rem;}
.loading-screen{min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f0e0c;flex-direction:column;gap:1rem;}
.spinner{width:36px;height:36px;border:3px solid #2e2c26;border-top-color:#e8c547;border-radius:50%;animation:spin .7s linear infinite;}
@keyframes spin{to{transform:rotate(360deg)}}

/* ── NAV ── */
.nav{position:sticky;top:0;z-index:100;background:rgba(15,14,12,.92);backdrop-filter:blur(12px);border-bottom:1px solid #2e2c26;padding:0 2rem;display:flex;align-items:center;justify-content:space-between;height:64px;}
.nav-logo{font-family:'Fraunces',serif;font-size:1.5rem;font-weight:800;color:#e8c547;}
.nav-logo span{color:#f0ead6;}
.nav-r{display:flex;gap:.5rem;align-items:center;}
.nbtn{background:none;border:none;cursor:pointer;color:#8a8272;font-size:.88rem;padding:.4rem .9rem;border-radius:6px;transition:all .2s;font-weight:500;}
.nbtn:hover,.nbtn.on{color:#f0ead6;background:#1a1916;}
.nbtn.cart{background:#e8c547;color:#0f0e0c;font-weight:600;position:relative;}
.nbtn.cart:hover{background:#c9a82e;}
.cbadge{position:absolute;top:-6px;right:-6px;background:#e85447;color:#fff;border-radius:50%;width:18px;height:18px;font-size:.65rem;display:flex;align-items:center;justify-content:center;font-weight:700;}
.user-chip{display:flex;align-items:center;gap:.6rem;background:#222118;border:1px solid #2e2c26;padding:.35rem .9rem;border-radius:8px;font-size:.85rem;}
.avatar{width:26px;height:26px;border-radius:50%;background:#e8c547;color:#0f0e0c;display:flex;align-items:center;justify-content:center;font-size:.73rem;font-weight:800;}
.uname{font-weight:500;max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.logbtn{background:none;border:none;color:#8a8272;cursor:pointer;font-size:.78rem;padding:.2rem .4rem;border-radius:4px;}
.logbtn:hover{color:#e85447;}
.admin-nav-badge{background:rgba(232,197,71,.12);border:1px solid rgba(232,197,71,.25);color:#e8c547;font-size:.7rem;font-weight:600;padding:.15rem .5rem;border-radius:4px;letter-spacing:.05em;}

/* ── HERO ── */
.hero{padding:5rem 2rem 4rem;max-width:1100px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:4rem;align-items:center;}
.hero-tag{display:inline-block;background:rgba(232,197,71,.12);color:#e8c547;border:1px solid rgba(232,197,71,.3);padding:.3rem .9rem;border-radius:100px;font-size:.78rem;font-weight:500;letter-spacing:.06em;text-transform:uppercase;margin-bottom:1.5rem;}
.hero h1{font-family:'Fraunces',serif;font-size:clamp(2.8rem,5vw,4.2rem);font-weight:800;line-height:1.08;letter-spacing:-.03em;margin-bottom:1.2rem;}
.hero h1 em{font-style:italic;color:#e8c547;font-weight:300;}
.hero-sub{color:#8a8272;font-size:1rem;line-height:1.7;margin-bottom:2rem;}
.hero-cta{display:flex;gap:1rem;flex-wrap:wrap;}
.bp{background:#e8c547;color:#0f0e0c;border:none;padding:.75rem 1.8rem;border-radius:8px;font-weight:600;font-size:.95rem;cursor:pointer;transition:all .2s;}
.bp:hover{background:#c9a82e;transform:translateY(-1px);}
.bo{background:none;color:#f0ead6;border:1px solid #2e2c26;padding:.75rem 1.8rem;border-radius:8px;font-weight:500;font-size:.95rem;cursor:pointer;transition:all .2s;}
.bo:hover{border-color:#8a8272;}
.stats{display:flex;gap:2rem;margin-top:3rem;}
.sv{font-family:'Fraunces',serif;font-size:2rem;font-weight:800;color:#e8c547;}
.sl{font-size:.78rem;color:#8a8272;margin-top:.2rem;}
.hero-vis{background:#1a1916;border:1px solid #2e2c26;border-radius:20px;padding:2rem;display:grid;grid-template-columns:1fr 1fr;gap:1rem;}
.fmini{background:#222118;border:1px solid #2e2c26;border-radius:12px;padding:1.2rem;text-align:center;cursor:pointer;transition:all .2s;}
.fmini:hover{border-color:rgba(232,197,71,.4);transform:translateY(-2px);}
.fmini .em{font-size:2rem;margin-bottom:.5rem;}
.fmini .nm{font-size:.82rem;font-weight:500;}
.fmini .pr{font-size:.75rem;color:#e8c547;margin-top:.2rem;}

/* ── MENU ── */
.sec{max-width:1100px;margin:0 auto;padding:3rem 2rem;}
.sec-hd{display:flex;align-items:baseline;gap:1rem;margin-bottom:2rem;}
.sec-title{font-family:'Fraunces',serif;font-size:2rem;font-weight:800;letter-spacing:-.02em;}
.sec-line{flex:1;height:1px;background:#2e2c26;}
.cats{display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:2rem;}
.ctab{background:#1a1916;border:1px solid #2e2c26;color:#8a8272;padding:.4rem 1rem;border-radius:100px;font-size:.85rem;cursor:pointer;transition:all .2s;font-weight:500;}
.ctab:hover{color:#f0ead6;border-color:#8a8272;}
.ctab.on{background:#e8c547;color:#0f0e0c;border-color:#e8c547;font-weight:600;}
.mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1.2rem;}
.mcard{background:#222118;border:1px solid #2e2c26;border-radius:14px;padding:1.4rem;transition:all .25s;position:relative;overflow:hidden;}
.mcard:hover{border-color:rgba(232,197,71,.35);transform:translateY(-2px);box-shadow:0 8px 30px rgba(0,0,0,.3);}
.mcard.na{opacity:.4;}
.cem{font-size:2.2rem;margin-bottom:.8rem;display:block;}
.ccat{font-size:.7rem;text-transform:uppercase;letter-spacing:.08em;color:#e8c547;font-weight:600;margin-bottom:.3rem;}
.cname{font-family:'Fraunces',serif;font-size:1.15rem;font-weight:600;margin-bottom:.4rem;}
.cdesc{font-size:.82rem;color:#8a8272;line-height:1.5;margin-bottom:1.2rem;}
.cft{display:flex;align-items:center;justify-content:space-between;}
.cprice{font-family:'Fraunces',serif;font-size:1.2rem;font-weight:700;color:#e8c547;}
.cprice span{font-size:.75rem;font-weight:400;color:#8a8272;}
.addbtn{background:#e8c547;color:#0f0e0c;border:none;width:32px;height:32px;border-radius:8px;font-size:1.2rem;cursor:pointer;transition:all .2s;display:flex;align-items:center;justify-content:center;font-weight:700;}
.addbtn:hover{background:#c9a82e;transform:scale(1.1);}
.nabadge{position:absolute;top:12px;right:12px;background:rgba(232,84,71,.15);color:#e85447;border:1px solid rgba(232,84,71,.3);font-size:.68rem;padding:.2rem .5rem;border-radius:4px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;}

/* ── CART ── */
.cart-ov{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:200;display:flex;justify-content:flex-end;backdrop-filter:blur(4px);}
.cart-panel{background:#1a1916;width:380px;max-width:100vw;height:100vh;overflow-y:auto;border-left:1px solid #2e2c26;display:flex;flex-direction:column;animation:sIn .25s ease;}
@keyframes sIn{from{transform:translateX(100%)}to{transform:translateX(0)}}
.cart-hd{padding:1.5rem;border-bottom:1px solid #2e2c26;display:flex;align-items:center;justify-content:space-between;}
.cart-title{font-family:'Fraunces',serif;font-size:1.4rem;font-weight:700;}
.xbtn{background:#222118;border:1px solid #2e2c26;color:#f0ead6;width:32px;height:32px;border-radius:8px;cursor:pointer;font-size:1.1rem;display:flex;align-items:center;justify-content:center;}
.citems{flex:1;padding:1rem 1.5rem;}
.ci{display:flex;align-items:center;gap:1rem;padding:.9rem 0;border-bottom:1px solid #2e2c26;}
.ciem{font-size:1.5rem;}
.ciinfo{flex:1;}
.cinm{font-size:.9rem;font-weight:500;}
.cipr{font-size:.8rem;color:#e8c547;margin-top:.1rem;}
.ciqty{display:flex;align-items:center;gap:.5rem;}
.qbtn{background:#222118;border:1px solid #2e2c26;color:#f0ead6;width:26px;height:26px;border-radius:6px;cursor:pointer;font-size:1rem;display:flex;align-items:center;justify-content:center;}
.qbtn:hover{border-color:#e8c547;color:#e8c547;}
.qnum{font-size:.9rem;font-weight:600;min-width:20px;text-align:center;}
.cart-ft{padding:1.5rem;border-top:1px solid #2e2c26;}
.ctotal{display:flex;justify-content:space-between;margin-bottom:1rem;font-size:1rem;}
.ctotal strong{font-family:'Fraunces',serif;font-size:1.3rem;color:#e8c547;}
.empty-c{text-align:center;padding:3rem 1rem;color:#8a8272;}
.empty-c div{font-size:3rem;margin-bottom:1rem;}
.osuccess{text-align:center;padding:2rem 1rem;}
.osuccess div{font-size:3rem;margin-bottom:1rem;}
.onum{font-family:'Fraunces',serif;font-size:1.8rem;color:#e8c547;font-weight:800;}

/* ── ADMIN ── */
.asec{max-width:1100px;margin:0 auto;padding:2rem;}
.a-hd{background:#1a1916;border:1px solid #2e2c26;border-radius:14px;padding:1.5rem 2rem;display:flex;align-items:center;justify-content:space-between;margin-bottom:2rem;}
.a-title{font-family:'Fraunces',serif;font-size:1.6rem;font-weight:800;}
.agrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1.2rem;}
.acard{background:#222118;border:1px solid #2e2c26;border-radius:14px;padding:1.4rem;}
.act{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:1rem;}
.ainfo{display:flex;gap:.8rem;align-items:center;}
.aem{font-size:1.8rem;}
.anm{font-weight:600;font-size:.95rem;}
.apr{font-size:.8rem;color:#e8c547;margin-top:.1rem;}
.togbtn{background:none;border:1px solid #2e2c26;border-radius:8px;padding:.3rem .7rem;font-size:.78rem;cursor:pointer;font-weight:600;transition:all .2s;}
.togbtn.on{color:#4ade80;border-color:rgba(74,222,128,.3);background:rgba(74,222,128,.08);}
.togbtn.off{color:#e85447;border-color:rgba(232,84,71,.3);background:rgba(232,84,71,.08);}
.aedit{display:flex;gap:.5rem;margin-top:.8rem;}
.ainp{flex:1;background:#1a1916;border:1px solid #2e2c26;color:#f0ead6;padding:.4rem .7rem;border-radius:6px;font-size:.82rem;}
.ainp:focus{outline:none;border-color:#e8c547;}
.svbtn{background:#e8c547;color:#0f0e0c;border:none;padding:.4rem .8rem;border-radius:6px;cursor:pointer;font-weight:600;font-size:.8rem;}

/* ── ORDERS ── */
.osec{max-width:1100px;margin:0 auto;padding:2rem;}
.ocard{background:#222118;border:1px solid #2e2c26;border-radius:14px;padding:1.4rem;margin-bottom:1rem;}
.ocHd{display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem;}
.oid{font-family:'Fraunces',serif;font-size:1.1rem;font-weight:700;}
.ostatus{padding:.25rem .7rem;border-radius:100px;font-size:.75rem;font-weight:600;}
.sp{background:rgba(232,197,71,.15);color:#e8c547;}
.sr{background:rgba(74,222,128,.12);color:#4ade80;}
.oil{font-size:.85rem;color:#8a8272;margin-bottom:.8rem;}
.otot{font-size:.9rem;}
.otot strong{color:#e8c547;}
.stbtn{background:none;border:1px solid #2e2c26;color:#f0ead6;padding:.3rem .8rem;border-radius:6px;cursor:pointer;font-size:.8rem;}
.stbtn:hover{border-color:#e8c547;color:#e8c547;}
.utag{font-size:.73rem;color:#8a8272;background:#1a1916;border:1px solid #2e2c26;padding:.2rem .5rem;border-radius:4px;}

.footer{border-top:1px solid #2e2c26;padding:2rem;text-align:center;color:#8a8272;font-size:.82rem;margin-top:3rem;}
.footer strong{color:#e8c547;font-family:'Fraunces',serif;}
@media(max-width:768px){
  .hero{grid-template-columns:1fr;gap:2rem;padding:3rem 1.5rem 2rem;}
  .hero-vis{display:none;}
  .nav{padding:0 1rem;}
  .sec,.asec,.osec{padding:2rem 1rem;}
  .uname{display:none;}
}
`;

// ─── AUTH SCREEN ──────────────────────────────────────────────────────────────
function AuthScreen() {
  const [mode, setMode]       = useState("login"); // login | register | forgot
  const [f, setF]             = useState({ name:"", email:"", password:"", roll:"" });
  const [errs, setErrs]       = useState({});
  const [alert, setAlert]     = useState(null);
  const [alertOk, setAlertOk] = useState(null);
  const [busy, setBusy]       = useState(false);

  const upd = (k, v) => { setF(p=>({...p,[k]:v})); setErrs(e=>({...e,[k]:""})); };

  const validate = () => {
    const e = {};
    if (mode==="register" && !f.name.trim()) e.name = "Full name required";
    if (mode==="register" && !f.roll.trim()) e.roll = "Roll number required";
    if (!f.email.trim())                     e.email = "Email required";
    else if (!/\S+@\S+\.\S+/.test(f.email)) e.email = "Invalid email";
    if (mode!=="forgot" && !f.password)      e.password = "Password required";
    else if (mode!=="forgot" && f.password.length<6) e.password = "Min 6 characters";
    return e;
  };

  const submit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrs(e); return; }
    setBusy(true); setAlert(null); setAlertOk(null);
    try {
      if (mode==="register") {
        const cred = await createUserWithEmailAndPassword(auth, f.email, f.password);
        // Store display name = "Name | ROLL" so we can parse it later
        await updateProfile(cred.user, { displayName: `${f.name.trim()} | ${f.roll.trim()}` });
      } else if (mode==="login") {
        await signInWithEmailAndPassword(auth, f.email, f.password);
      } else if (mode==="forgot") {
        await sendPasswordResetEmail(auth, f.email);
        setAlertOk("Password reset email sent! Check your inbox.");
        setMode("login");
      }
    } catch (err) {
      setAlert(friendlyError(err.code));
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (m) => { setMode(m); setAlert(null); setAlertOk(null); setErrs({}); };

  return (
    <div className="auth-wrap">
      <div className="glow ga"/><div className="glow gb"/>
      <div className="auth-box">
        <div className="auth-logo">Campus<span>Bites</span></div>
        <div className="auth-sub"> ck  Engineering College Canteen</div>

        <div className="firebase-badge">
          🔥 Powered by Firebase Authentication
        </div>

        {mode !== "forgot" && (
          <div className="auth-tabs">
            <button className={`at ${mode==="login"?"on":""}`} onClick={()=>switchMode("login")}>Sign In</button>
            <button className={`at ${mode==="register"?"on":""}`} onClick={()=>switchMode("register")}>Register</button>
          </div>
        )}

        {alert   && <div className="alert-err">⚠️ {alert}</div>}
        {alertOk && <div className="alert-ok">✅ {alertOk}</div>}

        {mode==="forgot" && (
          <div style={{marginBottom:"1.5rem"}}>
            <div style={{fontFamily:"'Fraunces',serif",fontSize:"1.3rem",fontWeight:700,marginBottom:".5rem"}}>Reset Password</div>
            <div style={{fontSize:".85rem",color:"#8a8272"}}>Enter your email and we'll send a reset link.</div>
          </div>
        )}

        {mode==="register" && (
          <>
            <div className="fgroup">
              <label className="flabel">Full Name</label>
              <input className={`finput${errs.name?" err":""}`} placeholder="Ravi Kumar" value={f.name} onChange={e=>upd("name",e.target.value)}/>
              {errs.name && <span className="ferr">{errs.name}</span>}
            </div>
            <div className="fgroup">
              <label className="flabel">Roll Number</label>
              <input className={`finput${errs.roll?" err":""}`} placeholder="22CS001" value={f.roll} onChange={e=>upd("roll",e.target.value)}/>
              {errs.roll && <span className="ferr">{errs.roll}</span>}
            </div>
          </>
        )}

        <div className="fgroup">
          <label className="flabel">College Email</label>
          <input className={`finput${errs.email?" err":""}`} type="email" placeholder="you@college.edu" value={f.email} onChange={e=>upd("email",e.target.value)}/>
          {errs.email && <span className="ferr">{errs.email}</span>}
        </div>

        {mode!=="forgot" && (
          <div className="fgroup">
            <label className="flabel">Password</label>
            <input className={`finput${errs.password?" err":""}`} type="password" placeholder="••••••••" value={f.password} onChange={e=>upd("password",e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()}/>
            {errs.password && <span className="ferr">{errs.password}</span>}
            {mode==="login" && (
              <button className="forgot-link" onClick={()=>switchMode("forgot")}>Forgot password?</button>
            )}
          </div>
        )}

        <button className="abtn" onClick={submit} disabled={busy}>
          {busy ? "Please wait…" : mode==="register" ? "Create Account" : mode==="forgot" ? "Send Reset Email" : "Sign In"}
        </button>

        {mode==="forgot" && (
          <>
            <div className="divider">or</div>
            <button className="ghost-btn" onClick={()=>switchMode("login")}>← Back to Sign In</button>
          </>
        )}
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [authUser, setAuthUser] = useState(undefined); // undefined = loading
  const [page, setPage]         = useState("home");
  const [menu, setMenu]         = useState(INITIAL_MENU);
  const [cat, setCat]           = useState("All");
  const [cart, setCart]         = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orders, setOrders]     = useState([]);
  const [orderDone, setOrderDone] = useState(null);
  const [editP, setEditP]       = useState({});

  // ── Listen to Firebase auth state ──────────────────────────────────────────
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user ?? null);
      setCart([]);
      setPage("home");
    });
    return () => unsub();
  }, []);

  // Parse displayName: "Full Name | ROLLNO"
  const parseName = (u) => {
    if (!u?.displayName) return { name: u?.email?.split("@")[0] || "User", roll: "—" };
    const parts = u.displayName.split(" | ");
    return { name: parts[0] || "User", roll: parts[1] || "—" };
  };

  const isAdmin  = authUser && ADMIN_EMAILS.includes(authUser.email);
  const { name, roll } = authUser ? parseName(authUser) : { name:"", roll:"" };
  const initials = name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2) || "U";

  const filtered  = cat==="All" ? menu : menu.filter(i=>i.category===cat);
  const cartTotal = cart.reduce((s,i)=>s+i.price*i.qty, 0);
  const cartCount = cart.reduce((s,i)=>s+i.qty, 0);

  const addCart = (item) => {
    if (!item.available) return;
    setCart(p => {
      const ex = p.find(c=>c.id===item.id);
      return ex ? p.map(c=>c.id===item.id?{...c,qty:c.qty+1}:c) : [...p,{...item,qty:1}];
    });
  };
  const updQty = (id, d) => setCart(p=>p.map(c=>c.id===id?{...c,qty:c.qty+d}:c).filter(c=>c.qty>0));

  const placeOrder = () => {
    const id = `#${++orderCounter}`;
    setOrders(p=>[{ id, items:[...cart], total:cartTotal, status:"pending",
      time:new Date().toLocaleTimeString(), user:name, roll, email:authUser.email }, ...p]);
    setOrderDone(id); setCart([]);
    setTimeout(()=>setOrderDone(null), 4000);
  };

  const toggleAvail = (id) => setMenu(p=>p.map(i=>i.id===id?{...i,available:!i.available}:i));
  const savePrice   = (id) => {
    const v = parseFloat(editP[id]);
    if (!isNaN(v) && v>0) {
      setMenu(p=>p.map(i=>i.id===id?{...i,price:v}:i));
      setEditP(p=>{const n={...p};delete n[id];return n;});
    }
  };

  const handleLogout = async () => { await signOut(auth); };

  const myOrders = isAdmin ? orders : orders.filter(o=>o.email===authUser?.email);

  // ── Loading state ──────────────────────────────────────────────────────────
  if (authUser === undefined) return (
    <><style>{css}</style>
    <div className="loading-screen">
      <div className="spinner"/>
      <div style={{color:"#8a8272",fontSize:".9rem"}}>Loading…</div>
    </div></>
  );

  // ── Not logged in ──────────────────────────────────────────────────────────
  if (!authUser) return <><style>{css}</style><AuthScreen/></>;

  // ── App ────────────────────────────────────────────────────────────────────
  return (
    <><style>{css}</style>
    <div>

      {/* NAV */}
      <nav className="nav">
        <div className="nav-logo">Campus<span>Bites</span></div>
        <div className="nav-r">
          {!isAdmin && <>
            <button className={`nbtn ${page==="home"?"on":""}`} onClick={()=>setPage("home")}>Menu</button>
            <button className={`nbtn ${page==="orders"?"on":""}`} onClick={()=>setPage("orders")}>
              My Orders{myOrders.length>0?` (${myOrders.length})`:""}
            </button>
            <button className="nbtn cart" onClick={()=>setCartOpen(true)}>
              🛒 Cart{cartCount>0&&<span className="cbadge">{cartCount}</span>}
            </button>
          </>}
          {isAdmin && <>
            <button className={`nbtn ${page==="admin"?"on":""}`} onClick={()=>setPage("admin")}>Menu Manager</button>
            <button className={`nbtn ${page==="orders"?"on":""}`} onClick={()=>setPage("orders")}>
              All Orders{orders.length>0?` (${orders.length})`:""}
            </button>
          </>}
          <div className="user-chip">
            <div className="avatar">{initials}</div>
            <span className="uname">{name}</span>
            {isAdmin && <span className="admin-nav-badge">ADMIN</span>}
            <button className="logbtn" onClick={handleLogout} title="Sign out">↩</button>
          </div>
        </div>
      </nav>

      {/* HOME / MENU */}
      {page==="home" && !isAdmin && (
        <>
          <div className="hero">
            <div>
              <div className="hero-tag">👋 Welcome back, {name.split(" ")[0]}!</div>
              <h1>Fresh food,<br/><em>every</em> day.</h1>
              <p className="hero-sub">Wholesome meals, quick snacks, and refreshing beverages — served hot at your campus canteen.</p>
              <div className="hero-cta">
                <button className="bp" onClick={()=>document.getElementById("msec")?.scrollIntoView({behavior:"smooth"})}>View Menu</button>
                <button className="bo" onClick={()=>setCartOpen(true)}>View Cart</button>
              </div>
              <div className="stats">
                <div><div className="sv">{menu.filter(i=>i.available).length}</div><div className="sl">Items Available</div></div>
                <div><div className="sv">₹10</div><div className="sl">Starts at</div></div>
                <div><div className="sv">8–8PM</div><div className="sl">Open daily</div></div>
              </div>
            </div>
            <div className="hero-vis">
              {menu.filter(i=>i.available).slice(0,4).map(item=>(
                <div className="fmini" key={item.id} onClick={()=>addCart(item)}>
                  <div className="em">{item.emoji}</div>
                  <div className="nm">{item.name}</div>
                  <div className="pr">₹{item.price}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="sec" id="msec">
            <div className="sec-hd"><h2 className="sec-title">Our Menu</h2><div className="sec-line"/></div>
            <div className="cats">
              {CATEGORIES.map(c=>(
                <button key={c} className={`ctab ${cat===c?"on":""}`} onClick={()=>setCat(c)}>{c}</button>
              ))}
            </div>
            <div className="mgrid">
              {filtered.map(item=>(
                <div key={item.id} className={`mcard ${!item.available?"na":""}`}>
                  {!item.available && <span className="nabadge">Unavailable</span>}
                  <span className="cem">{item.emoji}</span>
                  <div className="ccat">{item.category}</div>
                  <div className="cname">{item.name}</div>
                  <div className="cdesc">{item.desc}</div>
                  <div className="cft">
                    <div className="cprice">₹{item.price} <span>/ item</span></div>
                    {item.available && <button className="addbtn" onClick={()=>addCart(item)}>+</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ADMIN redirected to menu if on home */}
      {page==="home" && isAdmin && (
        <div style={{textAlign:"center",padding:"6rem 2rem",color:"#8a8272"}}>
          <div style={{fontSize:"3rem",marginBottom:"1rem"}}>⚙️</div>
          <p style={{fontFamily:"'Fraunces',serif",fontSize:"1.4rem",color:"#f0ead6",marginBottom:".5rem"}}>Admin Dashboard</p>
          <p style={{marginBottom:"1.5rem"}}>Use the nav above to manage the menu or view orders.</p>
          <button className="bp" onClick={()=>setPage("admin")}>Go to Menu Manager</button>
        </div>
      )}

      {/* ADMIN MENU MANAGER */}
      {page==="admin" && isAdmin && (
        <div className="asec">
          <div className="a-hd">
            <div className="a-title">⚙️ Menu Manager</div>
            <div style={{fontSize:".85rem",color:"#8a8272"}}>{menu.filter(i=>i.available).length}/{menu.length} items available</div>
          </div>
          <div className="agrid">
            {menu.map(item=>(
              <div className="acard" key={item.id}>
                <div className="act">
                  <div className="ainfo">
                    <div className="aem">{item.emoji}</div>
                    <div>
                      <div className="anm">{item.name}</div>
                      <div className="apr">₹{item.price} · {item.category}</div>
                    </div>
                  </div>
                  <button className={`togbtn ${item.available?"on":"off"}`} onClick={()=>toggleAvail(item.id)}>
                    {item.available?"ON":"OFF"}
                  </button>
                </div>
                <div className="aedit">
                  <input className="ainp" placeholder={`Price (₹${item.price})`} type="number"
                    value={editP[item.id]||""} onChange={e=>setEditP(p=>({...p,[item.id]:e.target.value}))}/>
                  <button className="svbtn" onClick={()=>savePrice(item.id)}>Save</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ORDERS */}
      {page==="orders" && (
        <div className="osec">
          <div className="sec-hd">
            <h2 className="sec-title">{isAdmin?"📋 All Orders":"📋 My Orders"}</h2>
            <div className="sec-line"/>
          </div>
          {myOrders.length===0 ? (
            <div style={{textAlign:"center",padding:"4rem",color:"#8a8272"}}>
              <div style={{fontSize:"3rem",marginBottom:"1rem"}}>📭</div>
              <p>{isAdmin?"No orders received yet.":"You haven't placed any orders yet."}</p>
            </div>
          ) : myOrders.map(o=>(
            <div key={o.id} className="ocard">
              <div className="ocHd">
                <div>
                  <div className="oid" style={{display:"flex",gap:".6rem",alignItems:"center",flexWrap:"wrap"}}>
                    {o.id}
                    {isAdmin && <span className="utag">👤 {o.user} · {o.roll}</span>}
                  </div>
                  <div style={{fontSize:".78rem",color:"#8a8272",marginTop:".2rem"}}>{o.time}</div>
                </div>
                <div style={{display:"flex",gap:".6rem",alignItems:"center"}}>
                  <span className={`ostatus ${o.status==="ready"?"sr":"sp"}`}>
                    {o.status==="ready"?"✅ Ready":"⏳ Pending"}
                  </span>
                  {isAdmin && o.status==="pending" && (
                    <button className="stbtn" onClick={()=>setOrders(p=>p.map(x=>x.id===o.id?{...x,status:"ready"}:x))}>
                      Mark Ready
                    </button>
                  )}
                </div>
              </div>
              <div className="oil">{o.items.map(i=>`${i.name} ×${i.qty}`).join(", ")}</div>
              <div className="otot">Total: <strong>₹{o.total}</strong></div>
            </div>
          ))}
        </div>
      )}

      {/* CART */}
      {cartOpen && !isAdmin && (
        <div className="cart-ov" onClick={e=>e.target===e.currentTarget&&setCartOpen(false)}>
          <div className="cart-panel">
            <div className="cart-hd">
              <div className="cart-title">Your Order</div>
              <button className="xbtn" onClick={()=>setCartOpen(false)}>✕</button>
            </div>
            <div className="citems">
              {orderDone ? (
                <div className="osuccess">
                  <div>🎉</div>
                  <p style={{fontWeight:600,marginBottom:".5rem"}}>Order placed!</p>
                  <div className="onum">{orderDone}</div>
                  <p style={{color:"#8a8272",fontSize:".85rem",marginTop:".8rem"}}>Check the Orders tab for your status.</p>
                </div>
              ) : cart.length===0 ? (
                <div className="empty-c"><div>🛒</div><p>Your cart is empty</p></div>
              ) : cart.map(item=>(
                <div key={item.id} className="ci">
                  <div className="ciem">{item.emoji}</div>
                  <div className="ciinfo">
                    <div className="cinm">{item.name}</div>
                    <div className="cipr">₹{item.price*item.qty}</div>
                  </div>
                  <div className="ciqty">
                    <button className="qbtn" onClick={()=>updQty(item.id,-1)}>−</button>
                    <span className="qnum">{item.qty}</span>
                    <button className="qbtn" onClick={()=>updQty(item.id,1)}>+</button>
                  </div>
                </div>
              ))}
            </div>
            {cart.length>0 && !orderDone && (
              <div className="cart-ft">
                <div className="ctotal"><span>Total</span><strong>₹{cartTotal}</strong></div>
                <button className="bp" style={{width:"100%"}} onClick={placeOrder}>Place Order</button>
              </div>
            )}
          </div>
        </div>
      )}

      <footer className="footer">
        <strong>CampusBites</strong> · Sunrise Engineering College Canteen · Open Mon–Sat, 8AM–8PM
      </footer>
    </div></>
  );
}