import { Link } from '@inertiajs/react';
import type { Site } from '../types/content';

export default function Brand({ site, footer = false }: { site: Site; footer?: boolean }) {
    return (
        <Link className={`wordmark${footer ? ' footer-logo' : ''}`} href="/" aria-label={`${site.brand_name} home`}>
            {site.logo_path ? (
                <img className="brand-image" src={`/storage/${site.logo_path}`} alt={site.brand_name} />
            ) : (
                <>
                    {site.brand_name}
                    <span>✳</span>
                </>
            )}
        </Link>
    );
}
