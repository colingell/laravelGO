import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import Brand from './Brand';
import { siteStyle, type Site } from '../types/content';

export default function StoreLayout({ children }: { children: ReactNode }) {
    const { user, site } = usePage<{ user: { name: string; is_admin: boolean } | null; site: Site }>().props;
    return (
        <div className="dashboard-shell" style={siteStyle(site)}>
            <header className="dashboard-header">
                <Brand site={site} />
                <nav aria-label="Account navigation">
                    <Link href="/">Shop</Link>
                    <Link href="/blog">Blog</Link>
                    {user && <Link href="/dashboard">My account</Link>}
                    {user?.is_admin && <Link href="/admin">Admin</Link>}
                    {user ? (
                        <Link href="/logout" method="post" as="button">
                            Sign out
                        </Link>
                    ) : (
                        <Link href="/login">Sign in</Link>
                    )}
                </nav>
            </header>
            <main className="dashboard-main">{children}</main>
        </div>
    );
}
