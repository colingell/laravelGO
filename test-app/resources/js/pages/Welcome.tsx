import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Brand from '../components/Brand';
import { siteStyle, type Site } from '../types/content';

type Product = {
    id: string;
    name: string;
    description: string;
    price: number;
    color: string;
    background: string;
    design: 'planet' | 'flower' | 'sun' | 'orbit';
    label: string;
};

type CartItem = { productId: string; size: string; quantity: number };
type ServerProduct = Omit<Product, 'id' | 'price'> & { id: number; price_cents: number };
type User = { name: string; is_admin: boolean };

const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
const heroProduct: Product = {
    id: 'hero',
    name: 'Wonky Planet Tee',
    description: '',
    price: 0,
    color: '#f5efdf',
    background: '#d3c4f1',
    design: 'planet',
    label: '',
};

const storageKey = 'wonky-planet-demo-cart';
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

function isCartItem(value: unknown): value is CartItem {
    if (typeof value !== 'object' || value === null) return false;
    const item = value as Record<string, unknown>;
    return (
        typeof item.productId === 'string' &&
        item.productId.length > 0 &&
        typeof item.size === 'string' &&
        sizes.includes(item.size) &&
        typeof item.quantity === 'number' &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 99
    );
}

export default function Welcome({
    products: serverProducts,
    user,
    site,
}: {
    products: ServerProduct[];
    user: User | null;
    site: Site;
}) {
    const products = serverProducts.map((product) => ({
        ...product,
        id: String(product.id),
        price: product.price_cents / 100,
    }));
    const [cart, setCart] = useState<CartItem[]>([]);
    const [ready, setReady] = useState(false);
    const [canSave, setCanSave] = useState(false);
    const [storageError, setStorageError] = useState('');
    const [bagOpen, setBagOpen] = useState(false);
    const [checkoutError, setCheckoutError] = useState('');
    const [checkingOut, setCheckingOut] = useState(false);

    useEffect(() => {
        try {
            const saved = window.localStorage.getItem(storageKey);
            if (saved) {
                const parsed: unknown = JSON.parse(saved);
                if (!Array.isArray(parsed) || !parsed.every(isCartItem)) throw new Error('Invalid saved bag');
                const available = parsed.filter((item: CartItem) =>
                    serverProducts.some((product) => String(product.id) === item.productId),
                );
                if (available.length !== parsed.length)
                    setStorageError('Some items are no longer available and were removed from your bag.');
                setCart(available);
            }
            setCanSave(true);
        } catch {
            setStorageError('Your saved bag could not be loaded. Your current bag may not be saved.');
        }
        setReady(true);
    }, [serverProducts]);

    useEffect(() => {
        if (!ready || !canSave) return;
        try {
            window.localStorage.setItem(storageKey, JSON.stringify(cart));
        } catch {
            setStorageError('Your bag could not be saved on this browser.');
        }
    }, [cart, ready, canSave]);

    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const total = cart.reduce((sum, item) => {
        const product = products.find((entry) => entry.id === item.productId);
        return sum + (product?.price ?? 0) * 100 * item.quantity;
    }, 0);

    function addToBag(productId: string, size: string) {
        setCart((current) => {
            const existing = current.find((item) => item.productId === productId && item.size === size);
            if (existing) {
                return current.map((item) =>
                    item === existing ? { ...item, quantity: Math.min(item.quantity + 1, 99) } : item,
                );
            }
            return [...current, { productId, size, quantity: 1 }];
        });
        setBagOpen(true);
    }

    function changeQuantity(productId: string, size: string, change: number) {
        setCart((current) =>
            current
                .map((item) =>
                    item.productId === productId && item.size === size
                        ? { ...item, quantity: Math.min(item.quantity + change, 99) }
                        : item,
                )
                .filter((item) => item.quantity > 0),
        );
    }

    function checkout() {
        setCheckoutError('');
        setCheckingOut(true);
        router.post(
            '/orders',
            {
                items: cart.map((item) => ({
                    product_id: Number(item.productId),
                    size: item.size,
                    quantity: item.quantity,
                })),
            },
            {
                onSuccess: () => {
                    try {
                        window.localStorage.removeItem(storageKey);
                    } catch {
                        window.alert('Your demo order was saved, but your bag could not be cleared on this browser.');
                    }
                },
                onError: (errors) =>
                    setCheckoutError(Object.values(errors).join(' ') || 'The demo order could not be placed.'),
                onFinish: () => setCheckingOut(false),
            },
        );
    }

    return (
        <>
            <Head title={`${site.brand_name} — tees for the beautifully offbeat`}>
                <meta name="description" content={site.hero_description} />
            </Head>
            <div className="storefront" style={siteStyle(site)}>
                <div className="announcement">{site.announcement}</div>
                <header className="site-header">
                    <Brand site={site} />
                    <nav className="main-nav" aria-label="Main navigation">
                        <a href="#shop">Shop the tees</a>
                        <a href="#about">Our little world</a>
                        <Link href="/blog">Blog</Link>
                        <Link href={user ? '/dashboard' : '/login'}>{user ? 'My account' : 'Sign in'}</Link>
                        {user?.is_admin && <Link href="/admin">Admin</Link>}
                    </nav>
                    <button
                        className="bag-button"
                        type="button"
                        onClick={() => setBagOpen(!bagOpen)}
                        aria-expanded={bagOpen}
                        aria-controls="shopping-bag"
                    >
                        <BagIcon /> <span>Bag</span> <span className="bag-count">{count}</span>
                    </button>
                </header>

                {bagOpen && (
                    <section className="bag-panel" id="shopping-bag" aria-label="Shopping bag">
                        <div className="bag-heading">
                            <div>
                                <span className="eyebrow">YOUR LITTLE HAUL</span>
                                <h2>
                                    Your bag <span>({count})</span>
                                </h2>
                            </div>
                            <button
                                className="close-button"
                                onClick={() => setBagOpen(false)}
                                aria-label="Close bag"
                                type="button"
                            >
                                ×
                            </button>
                        </div>
                        {cart.length === 0 ? (
                            <p className="empty-bag">Nothing in here yet. Your new favorite tee is waiting below.</p>
                        ) : (
                            <div className="bag-items">
                                {cart.map((item) => {
                                    const product = products.find((entry) => entry.id === item.productId);
                                    if (!product) return null;
                                    return (
                                        <div className="bag-item" key={`${item.productId}-${item.size}`}>
                                            <div className="bag-thumb" style={{ background: product.background }}>
                                                <TeeArt product={product} />
                                            </div>
                                            <div className="bag-item-info">
                                                <strong>{product.name}</strong>
                                                <span>
                                                    Size {item.size} · {money(product.price * 100)}
                                                </span>
                                                <div className="quantity">
                                                    <button
                                                        type="button"
                                                        onClick={() => changeQuantity(item.productId, item.size, -1)}
                                                        aria-label={`Remove one ${product.name}, size ${item.size}`}
                                                    >
                                                        −
                                                    </button>
                                                    <span>{item.quantity}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => changeQuantity(item.productId, item.size, 1)}
                                                        disabled={item.quantity >= 99}
                                                        aria-label={`Add one ${product.name}, size ${item.size}`}
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            </div>
                                            <strong>{money(product.price * 100 * item.quantity)}</strong>
                                        </div>
                                    );
                                })}
                                <div className="bag-total">
                                    <span>Subtotal</span>
                                    <strong>{money(total)}</strong>
                                </div>
                            </div>
                        )}
                        <p className="demo-notice">
                            Demo orders only. No payment is taken and nothing will be shipped.
                        </p>
                        {checkoutError && (
                            <p className="storage-warning" role="alert">
                                {checkoutError}
                            </p>
                        )}
                        {cart.length > 0 &&
                            (user ? (
                                <button
                                    className="button button-dark bag-continue"
                                    type="button"
                                    disabled={checkingOut}
                                    onClick={checkout}
                                >
                                    {checkingOut ? 'Placing demo order…' : 'Place demo order'} <span>↗</span>
                                </button>
                            ) : (
                                <Link className="button button-dark bag-continue" href="/login">
                                    Sign in to order <span>↗</span>
                                </Link>
                            ))}
                        <button
                            className="button button-dark bag-continue"
                            type="button"
                            onClick={() => {
                                setBagOpen(false);
                                document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
                            }}
                        >
                            Keep exploring <span>↗</span>
                        </button>
                    </section>
                )}
                {storageError && (
                    <p className="storage-warning" role="status">
                        {storageError}
                    </p>
                )}

                <main id="top">
                    <section className="hero">
                        <div className="hero-copy">
                            <div className="hero-kicker">
                                <span className="sparkle">✳</span> {site.hero_kicker}
                            </div>
                            <h1>
                                {site.hero_heading}
                                <br />
                                <em>{site.hero_emphasis}</em>
                            </h1>
                            <p>{site.hero_description}</p>
                            <a className="button button-dark" href="#shop">
                                {site.hero_button} <span>↗</span>
                            </a>
                            <div className="hero-footnote">
                                <span className="smiley">☺</span> MADE FOR BEING YOURSELF <span>★</span>
                            </div>
                        </div>
                        <div className="hero-art" aria-label="Illustration of the Wonky Planet T-shirt">
                            <div className="hero-art-top">
                                <span>
                                    GOOD TEES.
                                    <br />
                                    GOOD ENERGY.
                                </span>
                                <span>
                                    EST. WHENEVER
                                    <br />
                                    YOU WANT IT TO BE.
                                </span>
                            </div>
                            <div className="hero-orbit orbit-one" />
                            <div className="hero-orbit orbit-two" />
                            <span className="hero-star star-one">✳</span>
                            <span className="hero-star star-two">✦</span>
                            <span className="hero-star star-three">✧</span>
                            <div className="hero-tee">
                                <TeeArt product={heroProduct} />
                            </div>
                            <div className="hero-sticker">
                                100%
                                <br />
                                <strong>YOU</strong>
                                <br />✳
                            </div>
                            <div className="hero-art-bottom">
                                <span>AN EVERYDAY KIND OF EXTRA</span>
                                <span>01 — 04</span>
                            </div>
                        </div>
                    </section>

                    <div className="ticker" aria-hidden="true">
                        <div>
                            LESS PERFECT <span>✳</span> MORE PERSONALITY <span>✳</span> GOOD TEES FOR GOOD HUMANS{' '}
                            <span>✳</span> LESS PERFECT <span>✳</span> MORE PERSONALITY <span>✳</span> GOOD TEES FOR
                            GOOD HUMANS <span>✳</span>
                        </div>
                    </div>

                    <section className="shop-section" id="shop">
                        <div className="section-heading">
                            <div>
                                <span className="eyebrow">
                                    <span>✳</span> THE GOOD STUFF
                                </span>
                                <h2>
                                    {site.shop_heading}
                                    <br />
                                    <em>{site.shop_emphasis}</em>
                                </h2>
                            </div>
                            <p>{site.shop_intro}</p>
                        </div>
                        <div className="product-grid">
                            {products.map((product) => (
                                <ProductCard key={product.id} product={product} onAdd={addToBag} />
                            ))}
                        </div>
                        {products.length === 0 && <p>There are no tees in the shop yet. Check back soon.</p>}
                        <p className="sample-note">
                            A little heads-up: these are sample products and prices for our demo store.
                        </p>
                    </section>

                    <section className="about-section" id="about">
                        <div className="about-art">
                            <div className="about-planet">
                                <span>☺</span>
                            </div>
                            <span className="about-star">✳</span>
                            <span className="about-art-label">
                                A DIFFERENT
                                <br />
                                KIND OF PLANET.
                            </span>
                        </div>
                        <div className="about-copy">
                            <span className="eyebrow">A NOTE FROM OUR PLANET</span>
                            <h2>
                                {site.about_heading}
                                <br />
                                <em>{site.about_emphasis}</em>
                            </h2>
                            <p>{site.about_body}</p>
                            <a className="text-link" href="#shop">
                                EXPLORE THE TEES <span>↗</span>
                            </a>
                        </div>
                    </section>
                </main>
                <footer className="footer">
                    <div>
                        <Brand site={site} footer />
                        <p>{site.footer_text}</p>
                    </div>
                    <div className="footer-right">
                        <span>
                            THANKS FOR STOPPING BY <b>☺</b>
                        </span>
                        <a href="#top">BACK TO TOP ↑</a>
                    </div>
                    <div className="footer-bottom">
                        <span>© {site.brand_name} — DEMO STORE</span>
                        <span>MADE FOR THE BEAUTIFULLY OFFBEAT ✳</span>
                    </div>
                </footer>
            </div>
        </>
    );
}

function ProductCard({ product, onAdd }: { product: Product; onAdd: (id: string, size: string) => void }) {
    const [size, setSize] = useState('M');
    return (
        <article className="product-card">
            <div className="product-image" style={{ background: product.background }}>
                <span className="product-label">{product.label}</span>
                <TeeArt product={product} />
                <span className="product-spark">✳</span>
            </div>
            <div className="product-info">
                <div>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                </div>
                <strong>{money(product.price * 100)}</strong>
            </div>
            <div className="product-actions">
                <label>
                    <span className="sr-only">Size for {product.name}</span>
                    <select value={size} onChange={(event) => setSize(event.target.value)}>
                        {sizes.map((option) => (
                            <option key={option} value={option}>
                                Size {option}
                            </option>
                        ))}
                    </select>
                </label>
                <button type="button" onClick={() => onAdd(product.id, size)}>
                    Add to bag <span>+</span>
                </button>
            </div>
        </article>
    );
}

function TeeArt({ product }: { product: Product }) {
    const ink = product.design === 'orbit' ? '#f0d7a4' : '#3f305e';
    return (
        <svg className="tee-art" viewBox="0 0 300 340" role="img" aria-label={`${product.name} illustration`}>
            <path
                d="M92 48 120 34h60l28 14 57 42-32 58-26-16 8 165c-37 14-93 14-130 0l8-165-26 16-32-58z"
                fill={product.color}
                stroke={ink}
                strokeWidth="2.5"
                strokeLinejoin="round"
            />
            <path
                d="M120 34c2 19 14 27 30 27s28-8 30-27M91 48l-8 17M209 48l8 17M94 278c35 11 77 11 112 0"
                fill="none"
                stroke={ink}
                strokeWidth="2"
                opacity=".45"
            />
            {product.design === 'planet' && (
                <g fill="none" stroke={ink} strokeWidth="4">
                    <circle cx="150" cy="164" r="36" fill="#c6abe8" />
                    <ellipse cx="150" cy="164" rx="66" ry="15" transform="rotate(-20 150 164)" />
                    <path d="M137 167q13 17 26-1" strokeLinecap="round" />
                    <circle cx="138" cy="155" r="2" fill={ink} />
                    <circle cx="160" cy="155" r="2" fill={ink} />
                </g>
            )}
            {product.design === 'flower' && (
                <g fill="#f3d982" stroke={ink} strokeWidth="3">
                    <path d="M150 123c-8-28-30-13-19 4-23-14-35 9-11 17-25 8-11 30 11 17-11 20 12 30 19 6 8 24 30 14 19-6 22 13 36-9 11-17 24-8 12-31-11-17 11-17-11-32-19-4Z" />
                    <circle cx="150" cy="145" r="14" fill="#f3a99b" />
                    <path d="M150 181v40m0-16q-15-16-26-8 4 14 26 15m0-7q15-16 26-8-4 14-26 15" fill="none" />
                </g>
            )}
            {product.design === 'sun' && (
                <g fill="none" stroke={ink} strokeWidth="4" strokeLinecap="round">
                    <circle cx="150" cy="159" r="31" fill="#f3a99b" />
                    <path d="M150 110v-13m0 124v-13m-49-49H88m124 0h-13m-83-34-9-9m86 86-9-9m0-68 9-9m-86 86 9-9M137 165q13 14 26 0" />
                    <circle cx="139" cy="151" r="2" fill={ink} />
                    <circle cx="161" cy="151" r="2" fill={ink} />
                </g>
            )}
            {product.design === 'orbit' && (
                <g fill="none" stroke={ink} strokeWidth="3">
                    <circle cx="150" cy="160" r="33" />
                    <ellipse cx="150" cy="160" rx="61" ry="20" transform="rotate(-30 150 160)" />
                    <path d="m109 111 3-8 3 8 8 3-8 3-3 8-3-8-8-3zm78 78 3-8 3 8 8 3-8 3-3 8-3-8-8-3z" fill={ink} />
                    <path d="M140 166q10 10 20 0" strokeLinecap="round" />
                </g>
            )}
            <text x="150" y="242" textAnchor="middle" fill={ink} fontSize="9" fontWeight="800" letterSpacing="2">
                WONKY PLANET
            </text>
        </svg>
    );
}

function BagIcon() {
    return (
        <svg width="20" height="22" viewBox="0 0 20 22" fill="none" aria-hidden="true">
            <path
                d="M3 7h14l1 13H2L3 7Zm4 1V5a3 3 0 0 1 6 0v3"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}
