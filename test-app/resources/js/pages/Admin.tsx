import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import StoreLayout from '../components/StoreLayout';
import { money, type Order, type Product } from '../types/store';

type Metrics = { orders: number; pending: number; total_cents: number };

export default function Admin({
    products,
    orders,
    metrics,
}: {
    products: Product[];
    orders: Order[];
    metrics: Metrics;
}) {
    const [editing, setEditing] = useState<Product | null>(null);
    const [formKey, setFormKey] = useState(0);
    function edit(product: Product | null) {
        setEditing(product);
        setFormKey((key) => key + 1);
        document.getElementById('product-form')?.scrollIntoView({ behavior: 'smooth' });
    }
    return (
        <StoreLayout>
            <Head title="Store admin — Wonky Planet" />
            <div className="dashboard-title">
                <div>
                    <span className="eyebrow">MISSION CONTROL ✳</span>
                    <h1>Your store, at a glance.</h1>
                    <p>Manage your tees and keep an eye on your demo orders.</p>
                </div>
                <nav className="admin-content-nav" aria-label="Content management">
                    <Link className="outline-button" href="/admin/blog">
                        Manage blog ↗
                    </Link>
                    <Link className="outline-button" href="/admin/appearance">
                        Edit site appearance ↗
                    </Link>
                </nav>
            </div>
            <div className="metrics-grid">
                <div className="metric">
                    <span>DEMO ORDER VALUE</span>
                    <strong>{money(metrics.total_cents)}</strong>
                    <small>Excludes cancelled orders. Not revenue.</small>
                </div>
                <div className="metric">
                    <span>TOTAL ORDERS</span>
                    <strong>{metrics.orders}</strong>
                    <small>All demo orders</small>
                </div>
                <div className="metric">
                    <span>AWAITING ACTION</span>
                    <strong>{metrics.pending}</strong>
                    <small>Pending demo orders</small>
                </div>
                <div className="metric">
                    <span>PRODUCTS</span>
                    <strong>{products.length}</strong>
                    <small>Available in the shop</small>
                </div>
            </div>
            <div className="admin-grid">
                <section className="dashboard-card">
                    <div className="card-title">
                        <div>
                            <span className="eyebrow">THE COLLECTION</span>
                            <h2>Products</h2>
                        </div>
                        <button className="outline-button" type="button" onClick={() => edit(null)}>
                            + Add product
                        </button>
                    </div>
                    {products.length === 0 ? (
                        <p className="empty-state">No products yet. Add your first tee.</p>
                    ) : (
                        <div className="product-list">
                            {products.map((product) => (
                                <div className="admin-product" key={product.id}>
                                    <span
                                        className="product-swatch"
                                        style={{ background: product.background, color: product.color }}
                                    >
                                        ✳
                                    </span>
                                    <div>
                                        <strong>{product.name}</strong>
                                        <p className="muted">
                                            {product.description} · {money(product.price_cents)}
                                        </p>
                                    </div>
                                    <div className="admin-actions">
                                        <button type="button" onClick={() => edit(product)}>
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (window.confirm(`Remove ${product.name} from the shop?`))
                                                    router.delete(`/admin/products/${product.id}`);
                                            }}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
                <section className="dashboard-card" id="product-form">
                    <span className="eyebrow">{editing ? 'MAKE IT YOURS' : 'SOMETHING NEW'}</span>
                    <h2>{editing ? 'Edit product' : 'Add a product'}</h2>
                    <ProductForm key={formKey} product={editing} onDone={() => edit(null)} />
                </section>
            </div>
            <section className="dashboard-card orders-section">
                <span className="eyebrow">INCOMING ✳</span>
                <h2>Demo orders</h2>
                <p className="muted">
                    Showing the latest 100. Statuses are for demonstration only; no payment or fulfillment occurs.
                </p>
                {orders.length === 0 ? (
                    <p className="empty-state">No demo orders yet.</p>
                ) : (
                    orders.map((order) => <AdminOrder key={order.id} order={order} />)
                )}
            </section>
        </StoreLayout>
    );
}

function ProductForm({ product, onDone }: { product: Product | null; onDone: () => void }) {
    const form = useForm({
        name: product?.name ?? '',
        description: product?.description ?? '',
        price_cents: product?.price_cents ?? 3200,
        color: product?.color ?? '#f5efdf',
        background: product?.background ?? '#d3c4f1',
        design: product?.design ?? 'planet',
        label: product?.label ?? 'GOOD VIBES',
    });
    function submit(event: React.FormEvent) {
        event.preventDefault();
        if (product) form.put(`/admin/products/${product.id}`, { onSuccess: onDone });
        else form.post('/admin/products', { onSuccess: onDone });
    }
    return (
        <form className="stack-form" onSubmit={submit}>
            <label>
                Product name
                <input
                    required
                    maxLength={100}
                    value={form.data.name}
                    onChange={(event) => form.setData('name', event.target.value)}
                />
                {form.errors.name && <span className="field-error">{form.errors.name}</span>}
            </label>
            <label>
                Description
                <input
                    required
                    maxLength={255}
                    value={form.data.description}
                    onChange={(event) => form.setData('description', event.target.value)}
                />
                {form.errors.description && <span className="field-error">{form.errors.description}</span>}
            </label>
            <label>
                Price (US cents)
                <input
                    type="number"
                    min={1}
                    max={10000000}
                    required
                    value={form.data.price_cents}
                    onChange={(event) => form.setData('price_cents', Number(event.target.value))}
                />
                {form.errors.price_cents && <span className="field-error">{form.errors.price_cents}</span>}
            </label>
            <div className="form-row">
                <label>
                    Shirt color
                    <input
                        type="color"
                        value={form.data.color}
                        onChange={(event) => form.setData('color', event.target.value)}
                    />
                    {form.errors.color && <span className="field-error">{form.errors.color}</span>}
                </label>
                <label>
                    Background
                    <input
                        type="color"
                        value={form.data.background}
                        onChange={(event) => form.setData('background', event.target.value)}
                    />
                    {form.errors.background && <span className="field-error">{form.errors.background}</span>}
                </label>
            </div>
            <label>
                Illustration
                <select value={form.data.design} onChange={(event) => form.setData('design', event.target.value)}>
                    <option value="planet">Planet</option>
                    <option value="flower">Flower</option>
                    <option value="sun">Sun</option>
                    <option value="orbit">Orbit</option>
                </select>
                {form.errors.design && <span className="field-error">{form.errors.design}</span>}
            </label>
            <label>
                Product label
                <input
                    required
                    maxLength={30}
                    value={form.data.label}
                    onChange={(event) => form.setData('label', event.target.value)}
                />
                {form.errors.label && <span className="field-error">{form.errors.label}</span>}
            </label>
            <button className="button button-dark" disabled={form.processing}>
                {product ? 'Save product' : 'Add product'} <span>↗</span>
            </button>
            {product && (
                <button className="outline-button" type="button" onClick={onDone}>
                    Cancel editing
                </button>
            )}
        </form>
    );
}

function AdminOrder({ order }: { order: Order }) {
    const form = useForm({ status: order.status });
    return (
        <article className="order-card">
            <div className="order-top">
                <strong>
                    Order #{order.id} · {order.user?.name}
                </strong>
                <span className="status-pill">{order.status}</span>
            </div>
            <p className="muted">
                {order.user?.email} · {new Date(order.created_at).toLocaleDateString()} · {money(order.total_cents)}
            </p>
            <ul>
                {order.items?.map((item) => (
                    <li key={item.id}>
                        {item.name} · Size {item.size} × {item.quantity}
                        <span>{money(item.price_cents * item.quantity)}</span>
                    </li>
                ))}
            </ul>
            <form
                className="order-status-form"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.put(`/admin/orders/${order.id}/status`);
                }}
            >
                <label>
                    Status for order #{order.id}
                    <select value={form.data.status} onChange={(event) => form.setData('status', event.target.value)}>
                        <option value="pending">Pending</option>
                        <option value="fulfilled">Fulfilled</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </label>
                <button className="outline-button" disabled={form.processing}>
                    Update status
                </button>
                {form.errors.status && <span className="field-error">{form.errors.status}</span>}
            </form>
        </article>
    );
}
