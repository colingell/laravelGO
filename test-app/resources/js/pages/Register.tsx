import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '../components/StoreLayout';

export default function Register() {
    const form = useForm({ name: '', email: '', password: '', password_confirmation: '' });
    return (
        <StoreLayout>
            <Head title="Create account — Wonky Planet" />
            <section className="auth-card">
                <span className="eyebrow">COME ON IN ✳</span>
                <h1>Create an account.</h1>
                <p>Join our little world.</p>
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post('/register', { onFinish: () => form.reset('password', 'password_confirmation') });
                    }}
                >
                    <label>
                        Name
                        <input
                            required
                            maxLength={100}
                            autoComplete="name"
                            value={form.data.name}
                            onChange={(event) => form.setData('name', event.target.value)}
                        />
                        {form.errors.name && <span className="field-error">{form.errors.name}</span>}
                    </label>
                    <label>
                        Email
                        <input
                            type="email"
                            required
                            autoComplete="email"
                            value={form.data.email}
                            onChange={(event) => form.setData('email', event.target.value)}
                        />
                        {form.errors.email && <span className="field-error">{form.errors.email}</span>}
                    </label>
                    <label>
                        Password
                        <input
                            type="password"
                            required
                            minLength={8}
                            autoComplete="new-password"
                            value={form.data.password}
                            onChange={(event) => form.setData('password', event.target.value)}
                        />
                        {form.errors.password && <span className="field-error">{form.errors.password}</span>}
                    </label>
                    <label>
                        Confirm password
                        <input
                            type="password"
                            required
                            autoComplete="new-password"
                            value={form.data.password_confirmation}
                            onChange={(event) => form.setData('password_confirmation', event.target.value)}
                        />
                        {form.errors.password_confirmation && (
                            <span className="field-error">{form.errors.password_confirmation}</span>
                        )}
                    </label>
                    <button className="button button-dark" disabled={form.processing}>
                        Create account <span>↗</span>
                    </button>
                </form>
                <p>
                    Already have an account? <Link href="/login">Sign in</Link>
                </p>
            </section>
        </StoreLayout>
    );
}
