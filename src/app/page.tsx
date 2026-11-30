"use client";

import { createElement, useEffect, useState, type CSSProperties } from "react";

type ModelMaterial = {
  index: number;
  pbrMetallicRoughness?: {
    setBaseColorFactor: (color: string) => void;
  };
};

type ModelViewerElement = HTMLElement & {
  model?: { materials: ModelMaterial[] };
  zoom?: (keyPresses: number) => void;
};

type CartLine = {
  id: string;
  productId: string;
  size: number;
  colorId: string;
  quantity: number;
};

const shoeMaterials = new Set([0, 2, 3, 4]);
const products = [
  {
    id: "air-jordan-1",
    title: "Air Jordan",
    highlight: "1",
    category: "NIKE · RETRO HIGH",
    subtitle: "Retro High OG · Red / Black",
    sku: "AJ1-001",
    price: 2_899_000,
    priceLabel: "Rp 2.899.000",
    modelSrc: "/nike/nike_air_jordan_1.glb",
    cameraOrbit: "0deg 75deg 70%",
    modelAlt: "Sepasang sepatu Nike Air Jordan 1 beserta kotaknya, model 3D interaktif",
    viewerLabel: "AJ / HIGH OG",
    description: "Siluet klasik dengan konstruksi berlapis dan detail ikonik. Putar model 3D, pilih warna, lalu tentukan ukuranmu.",
  },
  {
    id: "journey-run",
    title: "Nike Journey",
    highlight: "Run",
    category: "NIKE · RUNNING",
    subtitle: "Journey Run · Original",
    sku: "NJR-001",
    price: 2_299_000,
    priceLabel: "Rp 2.299.000",
    modelSrc: "/nike/nike_journey_run_pair_box.glb",
    cameraOrbit: "0deg 75deg 100%",
    modelAlt: "Sepasang sepatu Nike Journey Run di atas kotak Nike, model 3D interaktif",
    viewerLabel: "NJ / JOURNEY RUN",
    description: "Nike Journey Run dengan bantalan ringan dan bentuk lari yang nyaman. Putar model 3D untuk melihat detailnya.",
  },
];
const sizes = [39, 40, 41, 42, 43, 44];
const colorOptions = [
  { id: "original", name: "Original", value: "#ffffff", swatch: "linear-gradient(135deg, #c72f36 0 48%, #17181b 49% 100%)" },
  { id: "black", name: "Midnight", value: "#282a2d", swatch: "#282a2d" },
  { id: "red", name: "University red", value: "#bc3433", swatch: "#bc3433" },
  { id: "blue", name: "Blue haze", value: "#5474a8", swatch: "#5474a8" },
  { id: "green", name: "Olive", value: "#647b51", swatch: "#647b51" },
  { id: "orange", name: "Sail orange", value: "#d9793d", swatch: "#d9793d" },
];

const modelStyle: CSSProperties = {
  display: "block",
  width: "100%",
  height: "100%",
  background: "transparent",
};

function getColorName(colorId: string) {
  return colorOptions.find((color) => color.id === colorId)?.name ?? colorOptions[0].name;
}

export default function Home() {
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [activeProductIndex, setActiveProductIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState("original");
  const [selectedSize, setSelectedSize] = useState(41);
  const [autoRotate, setAutoRotate] = useState(true);
  const [modelReady, setModelReady] = useState(false);
  const [cartItems, setCartItems] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const activeProduct = products[activeProductIndex];
  const activeColor = colorOptions.find((color) => color.id === selectedColor) ?? colorOptions[0];
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return total + item.quantity * (product?.price ?? 0);
  }, 0);

  useEffect(() => {
    const viewer = document.querySelector("model-viewer") as ModelViewerElement | null;
    const handleModelLoad = () => {
      setModelReady(true);
    };
    viewer?.addEventListener("load", handleModelLoad);
    void import("@google/model-viewer/dist/model-viewer-module.min.js");

    return () => viewer?.removeEventListener("load", handleModelLoad);
  }, []);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("nike-model-theme");
    if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
  }, []);

  useEffect(() => {
    const viewer = document.querySelector("model-viewer");
    if (autoRotate) viewer?.setAttribute("auto-rotate", "");
    else viewer?.removeAttribute("auto-rotate");
  }, [autoRotate]);

  useEffect(() => {
    if (!cartOpen) return;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCartOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [cartOpen]);

  useEffect(() => {
    const model = (document.querySelector("model-viewer") as ModelViewerElement | null)?.model;
    if (!modelReady || !model || activeProduct.id !== "air-jordan-1") return;

    for (const material of model.materials) {
      if (shoeMaterials.has(material.index)) {
        material.pbrMetallicRoughness?.setBaseColorFactor(activeColor.value);
      }
    }
  }, [activeColor.value, activeProduct.id, modelReady]);

  function toggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";
    window.localStorage.setItem("nike-model-theme", nextTheme);
    setTheme(nextTheme);
  }

  function zoomModel(amount: number) {
    const viewer = document.querySelector("model-viewer") as ModelViewerElement | null;
    viewer?.zoom?.(amount);
  }

  function resetCamera() {
    const viewer = document.querySelector("model-viewer");
    viewer?.setAttribute("camera-orbit", activeProduct.cameraOrbit);
    viewer?.setAttribute("camera-target", "auto auto auto");
  }

  function changeProduct(direction: number) {
    setModelReady(false);
    setSelectedColor("original");
    setActiveProductIndex((index) => (index + direction + products.length) % products.length);
  }

  function addToCart() {
    const id = `${activeProduct.id}-${selectedColor}-${selectedSize}`;
    setCartItems((items) => {
      const existingLine = items.find((item) => item.id === id);
      if (existingLine) {
        return items.map((item) => item.id === id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...items, { id, productId: activeProduct.id, size: selectedSize, colorId: selectedColor, quantity: 1 }];
    });
    setCartOpen(true);
  }

  function removeFromCart(id: string) {
    setCartItems((items) => items.filter((item) => item.id !== id));
  }

  return (
    <main className={`store-page theme-${theme}`}>
      <div className="ambient-glow ambient-glow-one" aria-hidden="true" />
      <div className="ambient-glow ambient-glow-two" aria-hidden="true" />

      <div className="top-controls">
        <a className="brand-lockup" href="#product" aria-label="Andes Project Ecommerce, ke produk">
          <span className="brand-symbol" aria-hidden="true">
            <svg viewBox="0 0 32 32"><path fillRule="evenodd" d="M2 29 13.1 3h5.8L30 29H2Zm10.3-8h7.4L16 12.4 12.3 21Z" /></svg>
          </span>
          <span className="brand-name">ANDES <span>PROJECT ECOMMERCE</span></span>
        </a>

        <div className="top-actions">
          <button
            className="icon-button theme-toggle"
            onClick={toggleTheme}
            aria-label={`Ganti ke tema ${theme === "light" ? "gelap" : "terang"}`}
            title={`Ganti ke tema ${theme === "light" ? "gelap" : "terang"}`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {theme === "light" ? (
                <path d="M20.4 15.1A8.5 8.5 0 0 1 8.9 3.6a8.6 8.6 0 1 0 11.5 11.5Z" />
              ) : (
                <><circle cx="12" cy="12" r="3.8" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>
              )}
            </svg>
          </button>
          <button
            className="cart-trigger"
            onClick={() => setCartOpen(true)}
            aria-label={`Buka keranjang, ${cartCount} barang`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 10.6a2 2 0 0 0 2 1.6h8.5a2 2 0 0 0 2-1.6L22 8H6" /><circle cx="9.5" cy="19" r="1" /><circle cx="18" cy="19" r="1" /></svg>
            <span>Tas</span>
            <span className="cart-count">{cartCount}</span>
          </button>
        </div>
      </div>

      <div className="page-content">
        <section className="product-hero" id="product" aria-labelledby="product-title">
          <div className="viewer-card">
            <div className="viewer-topline">
              <div className="viewer-live"><span className="live-dot" /> LIVE 3D VIEW</div>
              <span className="viewer-index">OBJECT / 00{activeProductIndex + 1}</span>
            </div>

            {createElement("model-viewer", {
              src: activeProduct.modelSrc,
              alt: activeProduct.modelAlt,
              "camera-controls": true,
              "camera-orbit": activeProduct.cameraOrbit,
              "camera-target": "auto auto auto",
              "rotation-per-second": "8deg",
              "environment-image": "neutral",
              "interaction-prompt": "none",
              "shadow-intensity": "1",
              "shadow-softness": "0.55",
              "min-camera-orbit": "auto auto 25%",
              "tone-mapping": "neutral",
              exposure: "0.52",
              loading: "eager",
              className: "product-model",
              style: modelStyle,
            })}

            <div className="viewer-caption"><span>{activeProduct.viewerLabel}</span><span>ROTATE TO EXPLORE <span className="caption-arrow">↗</span></span></div>
            <div className="camera-tools" role="group" aria-label="Kontrol model dan pilihan produk">
              <button type="button" onClick={() => changeProduct(-1)} aria-label="Produk sebelumnya" title="Produk sebelumnya"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg></button>
              <button type="button" onClick={() => zoomModel(1)} aria-label="Perbesar model" title="Perbesar">+</button>
              <button type="button" onClick={() => zoomModel(-1)} aria-label="Perkecil model" title="Perkecil">−</button>
              <button type="button" onClick={resetCamera} aria-label="Atur ulang kamera" title="Tampilan awal">↻</button>
              <button
                type="button"
                onClick={() => setAutoRotate((rotating) => !rotating)}
                aria-label={autoRotate ? "Jeda putaran model" : "Putar model"}
                aria-pressed={autoRotate}
                title={autoRotate ? "Jeda putaran" : "Putar model"}
              >
                {autoRotate ? "Ⅱ" : "▶"}
              </button>
              <button type="button" onClick={() => changeProduct(1)} aria-label="Produk berikutnya" title="Produk berikutnya"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg></button>
            </div>
            <div className="viewer-hint"><span className="hint-mouse">↔</span> Seret untuk memutar</div>
          </div>

          <aside className="product-panel" aria-label="Informasi dan opsi produk">
            <div className={`product-copy${activeProduct.id === "journey-run" ? " product-copy-journey" : ""}`}>
              <div className="product-kicker"><span className="kicker-line" /> ICON SERIES</div>
              <div>
                <p className="product-category">{activeProduct.category}</p>
                <h1 id="product-title" className={activeProduct.id === "journey-run" ? "product-title-compact" : undefined}>
                  {activeProduct.title} <span>{activeProduct.highlight}</span>
                </h1>
              </div>
              <p className="product-subtitle">{activeProduct.subtitle}</p>
              <p className="product-description">{activeProduct.description}</p>
            </div>

            <div className="purchase-panel">
              <div className="price-row">
                <div><span className="price-label">HARGA</span><strong className="product-price">{activeProduct.priceLabel}</strong></div>
                <span className="product-code">SKU / {activeProduct.sku}</span>
              </div>

              {activeProduct.id === "air-jordan-1" ? <div className="option-block">
                <div className="option-heading"><span>Warna</span><span className="option-current">{activeColor.name}</span></div>
                <div className="product-colors" role="group" aria-label="Pilih warna sepatu">
                  {colorOptions.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      className={`product-color${selectedColor === color.id ? " is-selected" : ""}`}
                      style={{ "--swatch-color": color.swatch } as CSSProperties}
                      onClick={() => setSelectedColor(color.id)}
                      aria-label={`Pilih warna ${color.name}`}
                      aria-pressed={selectedColor === color.id}
                      title={color.name}
                    ><span /></button>
                  ))}
                </div>
              </div> : <div className="option-block">
                <div className="option-heading"><span>Warna</span><span className="option-current">Original</span></div>
                <div className="product-colors" aria-label="Warna original Nike Journey Run">
                  <span className="product-color is-selected" style={{ "--swatch-color": "#77765f" } as CSSProperties}><span /></span>
                </div>
              </div>}

              <div className="option-block size-block">
                <div className="option-heading"><span>Ukuran EU</span><span className="option-current">EU / 39–44</span></div>
                <div className="size-grid" role="group" aria-label="Pilih ukuran EU">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`size-button${selectedSize === size ? " is-selected" : ""}`}
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={selectedSize === size}
                    >{size}</button>
                  ))}
                </div>
              </div>

            </div>
            <div className="purchase-actions">
              <button type="button" className="add-to-cart" onClick={addToCart}>
                <span>Tambah ke tas</span>
                <span className="button-price">{activeProduct.priceLabel}</span>
                <span className="button-arrow" aria-hidden="true">↗</span>
              </button>
            </div>
          </aside>
        </section>

        <section className="details-section" id="details" aria-labelledby="details-title">
          <div className="details-heading">
            <div><p className="section-kicker">CRAFTED IN EVERY LAYER <span>— 01.03</span></p><h2 id="details-title">Detail yang <span>mendefinisikan</span></h2></div>
          </div>
          <div className="detail-grid">
            <article className="detail-card">
              <span className="detail-number">01 / UPPER</span>
              <h3>Panel berlapis</h3>
              <p>Tekstur dan jahitan pada lapisan upper terlihat dari berbagai sudut.</p>
            </article>
            <article className="detail-card">
              <span className="detail-number">02 / LACING</span>
              <h3>Sistem tali klasik</h3>
              <p>Area tali dan kerah tinggi memberi karakter khas pada profil sepatu.</p>
            </article>
            <article className="detail-card">
              <span className="detail-number">03 / OUTSOLE</span>
              <h3>Sol bertekstur</h3>
              <p>Pola relief pada outsole dan bentuk midsole dibuat jelas di model 3D.</p>
            </article>
          </div>
          <div className="details-footer"><span>ANDES / PRODUCT 00{activeProductIndex + 1}</span><span>INTERACTIVE OBJECT SYSTEM <i>✳</i></span></div>
        </section>
      </div>

      {cartOpen && (
        <div className="cart-layer">
          <button className="cart-backdrop" type="button" onClick={() => setCartOpen(false)} aria-label="Tutup keranjang" />
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="drawer-header"><div><span className="drawer-kicker">ANDES / BAG</span><h2 id="cart-title">Tas belanja <span>({cartCount})</span></h2></div><button type="button" className="drawer-close" onClick={() => setCartOpen(false)} aria-label="Tutup keranjang">×</button></div>
            {cartItems.length === 0 ? (
              <div className="cart-empty"><div className="empty-bag">＋</div><h3>Belum ada pilihan</h3><p>Pilih warna dan ukuran, lalu tambahkan sepatu ke tasmu.</p><button type="button" onClick={() => setCartOpen(false)}>Lihat produk <span>↗</span></button></div>
            ) : (
              <>
                <div className="cart-lines">
                  {cartItems.map((item) => {
                    const product = products.find((entry) => entry.id === item.productId) ?? products[0];
                    const swatch = item.productId === "journey-run"
                      ? "#77765f"
                      : colorOptions.find((color) => color.id === item.colorId)?.swatch ?? "#fff";
                    return (
                      <article className="cart-line" key={item.id}>
                        <div className="cart-item-visual"><span className="cart-item-swatch" style={{ "--swatch-color": swatch } as CSSProperties} /></div>
                        <div className="cart-item-copy"><span className="cart-item-brand">{product.category}</span><h3>{product.title} {product.highlight}</h3><p>{getColorName(item.colorId)} <span>·</span> EU {item.size} <span>·</span> Qty {item.quantity}</p><strong>{product.priceLabel}</strong></div>
                        <button type="button" className="remove-item" onClick={() => removeFromCart(item.id)} aria-label={`Hapus ${product.title} ${product.highlight} dari keranjang`}>×</button>
                      </article>
                    );
                  })}
                </div>
                <div className="cart-summary"><div><span>Subtotal</span><strong>{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(cartSubtotal)}</strong></div><button type="button" onClick={() => setCartOpen(false)}>Lanjut belanja <span>↗</span></button></div>
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
