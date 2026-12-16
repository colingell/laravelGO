import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '../components/StoreLayout';

export default function Login() {
    const form = useForm({ email: '', password: '' });
    return (
        <StoreLayout>
            <Head title="Sign in — Wonky Planet" />
            <section className="auth-card">
                <span className="eyebrow">WELCOME BACK ✳</span>
                <h1>Sign in.</h1>
                <p>Good to see you again.</p>
                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post('/login', { onFinish: () => form.reset('password') });
                    }}
                >
                    <label>
                        Email
                        <input
                            type="email"
                            autoComplete="email"
                            required
                            value={form.data.email}
                            onChange={(event) => form.setData('email', event.target.value)}
                        />
                        {form.errors.email && <span className="field-error">{form.errors.email}</span>}
                    </label>
                    <label>
                        Password
                        <input
                            type="password"
                            autoComplete="current-password"
                            required
                            value={form.data.password}
                            onChange={(event) => form.setData('password', event.target.value)}
                        />
                        {form.errors.password && <span className="field-error">{form.errors.password}</span>}
                    </label>
                    <button className="button button-dark" disabled={form.processing}>
                        Sign in <span>↗</span>
                    </button>
                </form>
                <p>
                    New around here? <Link href="/register">Create an account</Link>
                </p>
            </section>
        </StoreLayout>
    );
}
