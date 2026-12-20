import { useState, useEffect } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "./firebase";

import glassesImg from "./assets/IMG-20261213-WA0022.jpg";
import redBowBagImg from "./assets/IMG-20261219-WA0001.jpg";
import brownBagImg from "./assets/IMG-20261219-WA0002.jpg";
import whiteBagImg from "./assets/IMG-20261219-WA0003.jpg";
import pinkBagImg from "./assets/IMG-20261219-WA0004.jpg";
import blackToteImg from "./assets/IMG-20261219-WA0005.jpg";
import beltedBagImg from "./assets/IMG-20261219-WA0006.jpg";
import lilacBeddingImg from "./assets/IMG-20261219-WA0007.jpg";
import blueBeddingImg from "./assets/IMG-20261219-WA0008.jpg";
import bwBowBagImg from "./assets/IMG-20261219-WA0009.jpg";

const WHATSAPP_NUMBER = "260972984577";
const DISPLAY_PHONE = "0972984577";
const EMAIL_ADDRESS = "espinahchisala@gmail.com";

const HERO_SLIDES = [
  {
    image: glassesImg,
    title: "Stylish Eyewear & Accessories",
    subtitle: "UV-protected frames and everyday essentials across Zambia.",
  },
  {
    image: redBowBagImg,
    title: "Statement Handbags",
    subtitle: "Fresh arrivals ready for WhatsApp inquiry and delivery.",
  },
  {
    image: brownBagImg,
    title: "Classic Structured Bags",
    subtitle: "Timeless pieces for work, errands, and gifting.",
  },
  {
    image: whiteBagImg,
    title: "Clean Everyday Carry",
    subtitle: "Minimalist bags available in limited stock.",
  },
  {
    image: pinkBagImg,
    title: "Soft Pastel Favorites",
    subtitle: "Curated fashion pieces for Zambia and neighbouring countries.",
  },
  {
    image: blackToteImg,
    title: "Spacious Totes",
    subtitle: "Practical leather-look totes built for daily use.",
  },
  {
    image: beltedBagImg,
    title: "Modern Shoulder Totes",
    subtitle: "Order directly via WhatsApp for fast confirmation.",
  },
  {
    image: lilacBeddingImg,
    title: "Home & Bedding Comfort",
    subtitle: "Fitted ruffle bedding sets in soothing shades.",
  },
  {
    image: blueBeddingImg,
    title: "Bedroom Upgrades",
    subtitle: "Soft sets to refresh your space.",
  },
  {
    image: bwBowBagImg,
    title: "Monochrome Bow Editions",
    subtitle: "Browse our full catalog on the Products Sold page.",
  },
];

const NAV_ITEMS = [
  ["home", "Home"],
  ["products", "Products Sold"],
  ["gallery", "Gallery"],
  ["about", "About"],
  ["faq", "Delivery & FAQ"],
  ["contact", "Contact"],
];

const whatsappLink = (message) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

const gmailComposeLink = (subject) =>
  `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    EMAIL_ADDRESS,
  )}&su=${encodeURIComponent(subject)}`;

export default function App() {
  const [page, setPage] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [leftSlideIndex, setLeftSlideIndex] = useState(0);
  const [rightSlideIndex, setRightSlideIndex] = useState(1);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Admin auth state
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Live products from Firestore
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Upload form state
  const [newProduct, setNewProduct] = useState({
    name: "",
    category: "General",
    price: "",
    description: "",
    image: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Track owner login state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Listen for live product updates from Firestore
  useEffect(() => {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setProducts(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoadingProducts(false);
      },
      (error) => {
        console.error("Error loading products:", error);
        setLoadingProducts(false);
      },
    );
    return () => unsubscribe();
  }, []);

  // Left pane auto-sliding every 20 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setLeftSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 20000);
    return () => clearInterval(timer);
  }, []);

  // Right pane auto-sliding every 15 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setRightSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleNavigate = (key) => {
    setPage(key);
    setMenuOpen(false);
  };

  const handleSelectSlide = (index) => {
    setLeftSlideIndex(index);
    setRightSlideIndex((index + 1) % HERO_SLIDES.length);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      alert(`Copy this email: ${EMAIL_ADDRESS}`);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword("");
    } catch {
      setAuthError("Invalid email or password.");
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const uploadToCloudinary = async (file) => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", preset);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: formData },
    );

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || "Image upload failed");
    return data.secure_url;
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!user) return alert("Please sign in as admin first.");
    if (!newProduct.name || !imageFile) return;

    setUploading(true);
    try {
      const imageUrl = await uploadToCloudinary(imageFile);

      await addDoc(collection(db, "products"), {
        name: newProduct.name.trim(),
        category: newProduct.category,
        price: newProduct.price.trim(),
        description: newProduct.description.trim(),
        image: imageUrl,
        createdAt: serverTimestamp(),
      });

      setNewProduct({
        name: "",
        category: "General",
        price: "",
        description: "",
        image: "",
      });
      setImageFile(null);
      e.target.reset();
    } catch (err) {
      alert("Failed to publish product: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!user) return;
    if (!window.confirm("Remove this product?")) return;
    try {
      await deleteDoc(doc(db, "products", id));
    } catch (err) {
      alert("Failed to remove product: " + err.message);
    }
  };

  const leftSlide = HERO_SLIDES[leftSlideIndex];
  const rightSlide = HERO_SLIDES[rightSlideIndex];

  return (
    <div>
      {/* Navigation Ribbon */}
      <nav className="navbar ribbon-nav">
        <div className="ribbon-top">
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
          <button
            type="button"
            className="brand ribbon-brand"
            onClick={() => handleNavigate("home")}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <img
                src="logo.png.webp"
                alt="Ekuch Trends Logo"
                style={{
                  height: "36px",
                  width: "36px",
                  objectFit: "contain",
                  borderRadius: "4px",
                }}
              />
              EKUCH <span>TRENDS</span>
            </div>
          </button>
          <span className="ribbon-spacer" aria-hidden="true" />
        </div>

        <div className={`nav-links ribbon-drawer ${menuOpen ? "open" : ""}`}>
          {NAV_ITEMS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`nav-btn ${page === key ? "active" : ""}`}
              onClick={() => handleNavigate(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 190,
            background: "rgba(0, 0, 0, 0.25)",
          }}
        />
      )}

      {/* HOME PAGE */}
      {page === "home" && (
        <>
          <section className="hero-slider hero-container-bg hero-split">
            <div className="hero-split-grid">
              {/* LEFT PANE (20s) */}
              <div className="hero-pane hero-pane-left">
                {HERO_SLIDES.map((slide, i) => (
                  <div
                    key={`left-${i}`}
                    className="slide-bg"
                    style={{
                      backgroundImage: `url(${slide.image})`,
                      opacity: i === leftSlideIndex ? 1 : 0,
                    }}
                  />
                ))}
                <div className="pane-overlay" />
                <div className="pane-content">
                  <h1>{leftSlide.title}</h1>
                  <p>{leftSlide.subtitle}</p>
                  <div className="pane-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handleNavigate("products")}
                    >
                      View Products
                    </button>
                    <a
                      className="btn btn-outline"
                      href={whatsappLink(
                        `Hello Ekuch Trends! I saw "${leftSlide.title}" and would like to inquire.`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Chat on WhatsApp
                    </a>
                  </div>
                </div>
              </div>

              {/* RIGHT PANE (15s) */}
              <div className="hero-pane hero-pane-right">
                {HERO_SLIDES.map((slide, i) => (
                  <div
                    key={`right-${i}`}
                    className="slide-bg slide-bg-right"
                    style={{
                      backgroundImage: `url(${slide.image})`,
                      opacity: i === rightSlideIndex ? 1 : 0,
                    }}
                  />
                ))}
                <div className="pane-overlay pane-overlay-right" />
                <div className="pane-content">
                  <h2>{rightSlide.title}</h2>
                  <p>{rightSlide.subtitle}</p>
                  <div className="pane-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handleNavigate("products")}
                    >
                      View Products
                    </button>
                    <a
                      className="btn btn-outline"
                      href={whatsappLink(
                        `Hello Ekuch Trends! I saw "${rightSlide.title}" and would like to inquire.`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Chat on WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="slider-dots">
              {HERO_SLIDES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className={`dot ${i === leftSlideIndex ? "active" : ""}`}
                  onClick={() => handleSelectSlide(i)}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
          </section>

          <section className="container">
            <h2 className="section-title">Featured Goods</h2>
            <p className="section-subtitle">
              Click any item below to inquire directly via WhatsApp.
            </p>
            {loadingProducts ? (
              <p>Loading products...</p>
            ) : products.length === 0 ? (
              <p>No products posted yet. Check back soon!</p>
            ) : (
              <div className="grid">
                {products.slice(0, 3).map((item) => (
                  <div className="card" key={item.id}>
                    <img src={item.image} alt={item.name} />
                    <div className="card-body">
                      <span className="card-tag">{item.category}</span>
                      <h3>{item.name}</h3>
                      {item.price && (
                        <div className="card-price">{item.price}</div>
                      )}
                      <div className="card-actions">
                        <a
                          className="btn btn-whatsapp"
                          href={whatsappLink(
                            `Hi Ekuch Trends, I am interested in: ${item.name} (${item.price || "price inquiry"}).`,
                          )}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Inquire on WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* PRODUCTS SOLD PAGE (ADMIN LOGIN + CLOUDINARY UPLOAD + LIVE FEED) */}
      {page === "products" && (
        <section className="container">
          <h2 className="section-title">Products Sold</h2>
          <p className="section-subtitle">
            Browse our advertised goods. Only the owner can sign in to post or
            remove items.
          </p>

          {user ? (
            <form className="form-box" onSubmit={handleAddProduct}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                }}
              >
                <h3>Post a New Product Advertisement</h3>
                <button
                  type="button"
                  className="btn"
                  style={{ background: "#eee", color: "#333" }}
                  onClick={handleLogout}
                >
                  Sign Out ({user.email})
                </button>
              </div>
              <div className="form-grid">
                <input
                  type="text"
                  placeholder="Product Name *"
                  value={newProduct.name}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, name: e.target.value })
                  }
                  required
                />
                <input
                  type="text"
                  placeholder="Price (e.g. K350)"
                  value={newProduct.price}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, price: e.target.value })
                  }
                />
                <select
                  value={newProduct.category}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, category: e.target.value })
                  }
                >
                  <option>General</option>
                  <option>Fashion</option>
                  <option>Accessories</option>
                  <option>Home & Living</option>
                  <option>Electronics</option>
                </select>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
              <textarea
                rows="2"
                placeholder="Short description of the product..."
                style={{ marginTop: "1rem" }}
                value={newProduct.description}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, description: e.target.value })
                }
              />
              <button
                type="submit"
                className="btn btn-primary"
                style={{ marginTop: "1rem" }}
                disabled={uploading}
              >
                {uploading ? "Uploading..." : "Publish Product"}
              </button>
            </form>
          ) : (
            <form className="form-box" onSubmit={handleLogin}>
              <h3>Owner Login (To Post Products)</h3>
              <div className="form-grid">
                <input
                  type="email"
                  placeholder="Admin Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {authError && (
                <p style={{ color: "#c0392b", marginTop: "0.75rem" }}>
                  {authError}
                </p>
              )}
              <button
                type="submit"
                className="btn btn-primary"
                style={{ marginTop: "1rem" }}
              >
                Sign In
              </button>
            </form>
          )}

          {loadingProducts ? (
            <p>Loading products...</p>
          ) : products.length === 0 ? (
            <p>No products have been posted yet.</p>
          ) : (
            <div className="grid">
              {products.map((item) => (
                <div className="card" key={item.id}>
                  <img src={item.image} alt={item.name} />
                  <div className="card-body">
                    <span className="card-tag">{item.category}</span>
                    <h3>{item.name}</h3>
                    {item.price && (
                      <div className="card-price">{item.price}</div>
                    )}
                    <p
                      style={{
                        fontSize: "0.9rem",
                        color: "#555",
                        marginBottom: "1rem",
                      }}
                    >
                      {item.description}
                    </p>
                    <div className="card-actions">
                      <a
                        className="btn btn-whatsapp"
                        href={whatsappLink(
                          `Hello Ekuch Trends! I want to ask about "${item.name}" (${item.price || "price inquiry"}).`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                      >
                        WhatsApp
                      </a>
                      {user && (
                        <button
                          type="button"
                          className="btn"
                          style={{ background: "#eee", color: "#333" }}
                          onClick={() => handleDeleteProduct(item.id)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* GALLERY PAGE */}
      {page === "gallery" && (
        <section className="container">
          <h2 className="section-title">Gallery & Lookbook</h2>
          <p className="section-subtitle">
            Every picture posted on the Products Sold page automatically
            displays here too.
          </p>
          {loadingProducts ? (
            <p>Loading gallery...</p>
          ) : products.length === 0 ? (
            <p>No images yet.</p>
          ) : (
            <div className="grid">
              {products.map((item) => (
                <div className="card" key={item.id}>
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ height: "300px" }}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ABOUT PAGE */}
      {page === "about" && (
        <section className="container">
          <h2 className="section-title">About Ekuch Trends</h2>
          <div className="form-box">
            <p style={{ marginBottom: "1rem" }}>
              <strong>Ekuch Trends</strong> is a personal business created to
              showcase and advertise quality, trendy, and affordable goods
              directly to customers in <strong>Zambia</strong> and neighbouring
              countries.
            </p>
            <p>
              Whether you are shopping for yourself, your family, or reselling,
              our goal is to make it simple to view available items and reach
              out directly via WhatsApp or email for fast, personal service.
            </p>
          </div>
        </section>
      )}

      {/* DELIVERY & FAQ PAGE */}
      {page === "faq" && (
        <section className="container">
          <h2 className="section-title">Delivery & FAQ</h2>
          <p className="section-subtitle">
            Helpful information for buyers in Zambia and surrounding countries.
          </p>
          <div className="faq-item">
            <h4>How do I order or inquire about a product?</h4>
            <p>
              Click the WhatsApp button on any product or open Gmail to{" "}
              {EMAIL_ADDRESS}.
            </p>
          </div>
          <div className="faq-item">
            <h4>Do you deliver across Zambia?</h4>
            <p>
              Yes—local pickup we use Platnum Couries. Message us on WhatsApp (
              {DISPLAY_PHONE}) to confirm delivery costs.
            </p>
          </div>
          <div className="faq-item">
            <h4>Do you serve neighbouring countries?</h4>
            <p>
              When needs arise but not much! Customers from DRC, Malawi,
              Tanzania, Zimbabwe, and nearby regions are welcome to reach out on
              WhatsApp to arrange cross-border transport options.
            </p>
          </div>
        </section>
      )}

      {/* CONTACT PAGE */}
      {page === "contact" && (
        <section className="container">
          <h2 className="section-title">Contact Us</h2>
          <p className="section-subtitle">
            Reach out directly for product availability, pricing, and delivery
            details.
          </p>
          <div className="form-box">
            <p style={{ marginBottom: "0.8rem" }}>
              <strong>WhatsApp / Phone:</strong> {DISPLAY_PHONE}
            </p>
            <p style={{ marginBottom: "1.5rem" }}>
              <strong>Email:</strong>{" "}
              <a
                href={gmailComposeLink("Inquiry - Ekuch Trends")}
                target="_blank"
                rel="noreferrer"
              >
                {EMAIL_ADDRESS}
              </a>
            </p>
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
              <a
                className="btn btn-whatsapp"
                href={whatsappLink(
                  "Hello Ekuch Trends! I'd like to get in touch.",
                )}
                target="_blank"
                rel="noreferrer"
              >
                Message on WhatsApp
              </a>
              <a
                className="btn btn-primary"
                href={gmailComposeLink("Inquiry - Ekuch Trends")}
                target="_blank"
                rel="noreferrer"
              >
                Send an Email
              </a>
              <button
                type="button"
                className="btn"
                style={{ background: "#eee", color: "#16161a" }}
                onClick={handleCopyEmail}
              >
                {copiedEmail ? "Email Copied" : "Copy Email"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Floating WhatsApp Button */}
      <a
        className="whatsapp-float"
        href={whatsappLink("Hello Ekuch Trends!")}
        target="_blank"
        rel="noreferrer"
      >
        WhatsApp Us
      </a>

      <footer className="footer">
        <p>
          © {new Date().getFullYear()} Ekuch Trends · Serving Zambia &
          Neighbouring Countries
        </p>
        <p style={{ fontSize: "0.85rem", marginTop: "0.4rem" }}>
          WhatsApp: {DISPLAY_PHONE} · Email: {EMAIL_ADDRESS}
        </p>
      </footer>
    </div>
  );
}
