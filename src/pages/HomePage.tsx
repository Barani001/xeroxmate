import { ArrowRight, BadgeCheck, Clock3, FileUp, MapPin, ShieldCheck, Store, WalletCards, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { isSupabaseConfigured } from "../lib/supabase";

const features = [
  { icon: MapPin, title: "Find nearby print shops", text: "Discover approved Xerox shops around your college, town or current location." },
  { icon: FileUp, title: "Upload documents online", text: "Prepare your PDF and printing preferences before you reach the shop." },
  { icon: Clock3, title: "Skip the waiting line", text: "Track the order status and visit the shop when your prints are ready." },
  { icon: WalletCards, title: "Clear pricing", text: "See shop-specific prices and choose online payment or cash at collection." },
  { icon: ShieldCheck, title: "Private documents", text: "Your documents are designed to be available only to authorized people." },
  { icon: Store, title: "Independent local shops", text: "Each approved shop manages its own services, prices and incoming orders." },
];

export function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow"><Zap size={13} /> SMARTER PRINTING STARTS HERE</div>
            <h1>Your prints.<br /><span>Your time.</span><br />Your convenience.</h1>
            <p className="hero-copy">Upload your documents, choose a nearby Xerox shop, and collect your prints when they are ready. Less waiting at the counter. More time for what matters.</p>
            <div className="hero-buttons">
              <Link to="/shops" className="btn btn-primary">Find a print shop <ArrowRight size={16} /></Link>
              <Link to="/register-shop" className="btn btn-outline">Register your shop</Link>
            </div>
            <div className="trust-row">
              <span className="trust-item"><BadgeCheck size={15} color="#16834b" /> Approved local shops</span>
              <span className="trust-item"><ShieldCheck size={15} color="#315efb" /> Secure document workflow</span>
            </div>
          </div>
          <div className="hero-visual" aria-label="Illustration of an online print order">
            <div className="visual-glow" />
            <div className="print-card">
              <div className="print-card-top"><strong style={{ fontSize: 14 }}>Your print order</strong><span className="mini-label">ORDER PREVIEW</span></div>
              <div className="file-row">
                <div className="pdf-icon"><FileUp size={21} /></div>
                <div><div className="file-name">assignment_final.pdf</div><div className="file-meta">24 pages · PDF document</div></div>
                <span className="status-pill">Ready soon</span>
              </div>
              <div className="progress"><span /></div>
              <div className="shop-strip">
                <div className="shop-avatar"><Store size={17} /></div>
                <div><div className="shop-name">Your selected Xerox shop</div><div className="shop-sub">Order status preview · Illustrative</div></div>
                <div className="price-tag">₹ —</div>
              </div>
              <p style={{ color: "#929bad", fontSize: 10, margin: "14px 2px 0" }}>Illustrative interface preview. No real order has been placed.</p>
            </div>
            <div className="floating-note"><span className="note-icon"><BadgeCheck size={17} /></span><span>Collect when ready</span></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div className="section-kicker">Why XeroxMate</div>
            <h2>Printing made simpler for everyone</h2>
            <p>One platform connecting students, staff and independent Xerox shops across colleges, towns and cities.</p>
          </div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, title, text }) => (
              <article className="feature-card" key={title}>
                <div className="feature-icon"><Icon size={21} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "#f0f3fb" }}>
        <div className="container">
          <div className="section-head">
            <div className="section-kicker">Simple process</div>
            <h2>From document to collection in four steps</h2>
            <p>The complete ordering workflow will be connected to live shops and orders in upcoming development phases.</p>
          </div>
          <div className="steps">
            {[
              ["01", "Choose a shop", "Find an approved Xerox shop that suits your location and needs."],
              ["02", "Upload your PDF", "Select copies, colour, paper size, sides and finishing options."],
              ["03", "Track your order", "Follow updates as the shop accepts and prepares your print job."],
              ["04", "Collect your prints", "Visit the selected shop and verify collection securely."],
            ].map(([number, title, text]) => (
              <article className="step" key={number}><div className="step-number">STEP {number}</div><h3>{title}</h3><p>{text}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div><h2>Run a Xerox or printing shop?</h2><p>Bring your shop online, manage incoming orders and serve customers with less counter congestion.</p></div>
            <Link to="/register-shop" className="btn">Register your shop <ArrowRight size={16} /></Link>
          </div>
          <p style={{ textAlign: "center", color: "#8a94a7", fontSize: 11, marginTop: 18 }}>
            {isSupabaseConfigured ? "Supabase environment values detected. Backend features will be enabled in later phases." : "Development setup: Supabase credentials have not been added yet."}
          </p>
        </div>
      </section>
    </main>
  );
}