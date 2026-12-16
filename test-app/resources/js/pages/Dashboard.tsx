import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '../components/StoreLayout';
import { money, type Order, type User } from '../types/store';

export default function Dashboard({ user, orders }: { user: User; orders: Order[] }) {
    const form = useForm({ name: user.name });
    return (
        <StoreLayout>
            <Head title="My account — Wonky Planet" />
            <div className="dashboard-title">
                <div>
                    <span className="eyebrow">YOUR LITTLE CORNER ✳</span>
                    <h1>Hello, {user.name}.</h1>
                    <p>Keep track of your demo orders and account details.</p>
                </div>
                <Link className="button button-dark" href="/">
                    Explore the shop <span>↗</span>
                </Link>
            </div>
            <div className="dashboard-grid">
                <section className="dashboard-card">
                    <div className="card-title">
                        <div>
                            <span className="eyebrow">THE GOOD STUFF</span>
                            <h2>Your orders</h2>
                        </div>
                    </div>
                    <p className="muted">
                        Demo orders only; no payment is taken and nothing will be shipped. Showing your latest 100
                        orders.
                    </p>
                    {orders.length === 0 ? (
                        <p className="empty-state">No orders yet. Your next favorite tee is waiting.</p>
                    ) : (
                        orders.map((order) => (
                            <article className="order-card" key={order.id}>
                                <div className="order-top">
                                    <strong>Order #{order.id}</strong>
                                    <span className="status-pill">{order.status}</span>
                                </div>
                                <p className="muted">
                                    {new Date(order.created_at).toLocaleDateString()} · {money(order.total_cents)}
                                </p>
                                <ul>
                                    {order.items?.map((item) => (
                                        <li key={item.id}>
                                            {item.name} · Size {item.size} × {item.quantity}{' '}
                                            <span>{money(item.price_cents * item.quantity)}</span>
                                        </li>
                                    ))}
                                </ul>
                            </article>
                        ))
                    )}
                </section>
                <section className="dashboard-card">
                    <span className="eyebrow">THE DETAILS</span>
                    <h2>Your account</h2>
                    <p className="muted">{user.email}</p>
                    <form
                        className="stack-form"
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.put('/dashboard');
                        }}
                    >
                        <label>
                            Display name
                            <input
                                value={form.data.name}
                                required
                                maxLength={100}
                                onChange={(event) => form.setData('name', event.target.value)}
                            />
                            {form.errors.name && <span className="field-error">{form.errors.name}</span>}
                        </label>
                        <button className="button button-dark" disabled={form.processing}>
                            Save changes <span>↗</span>
                        </button>
                        {form.recentlySuccessful && <p role="status">Account updated.</p>}
                    </form>
                </section>
            </div>
        </StoreLayout>
    );
}
