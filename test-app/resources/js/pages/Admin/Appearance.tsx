import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useRef } from 'react';
import StoreLayout from '../../components/StoreLayout';
import type { Site } from '../../types/content';

export default function Appearance() {
    const { site } = usePage<{ site: Site }>().props;
    const form = useForm({
        brand_name: site.brand_name,
        announcement: site.announcement,
        hero_kicker: site.hero_kicker,
        hero_heading: site.hero_heading,
        hero_emphasis: site.hero_emphasis,
        hero_description: site.hero_description,
        hero_button: site.hero_button,
        shop_heading: site.shop_heading,
        shop_emphasis: site.shop_emphasis,
        shop_intro: site.shop_intro,
        about_heading: site.about_heading,
        about_emphasis: site.about_emphasis,
        about_body: site.about_body,
        footer_text: site.footer_text,
        primary_color: site.primary_color,
        accent_color: site.accent_color,
        background_color: site.background_color,
    });
    const logo = useForm<{ logo: File | null }>({ logo: null });
    const logoForm = useRef<HTMLFormElement>(null);
    const textFields = [
        ['brand_name', 'Brand name', 60],
        ['announcement', 'Announcement bar', 200],
        ['hero_kicker', 'Hero overline', 100],
        ['hero_heading', 'Hero heading', 100],
        ['hero_emphasis', 'Hero emphasized heading', 100],
        ['hero_button', 'Hero button label', 60],
        ['shop_heading', 'Shop heading', 100],
        ['shop_emphasis', 'Shop emphasized heading', 100],
        ['about_heading', 'About heading', 100],
        ['about_emphasis', 'About emphasized heading', 100],
    ] as const;
    const longFields = [
        ['hero_description', 'Hero description', 500],
        ['shop_intro', 'Shop introduction', 300],
        ['about_body', 'About text', 1000],
        ['footer_text', 'Footer text', 300],
    ] as const;
    const colorFields = [
        ['primary_color', 'Primary color'],
        ['accent_color', 'Accent color'],
        ['background_color', 'Background color'],
    ] as const;
    return (
        <StoreLayout>
            <Head title="Site appearance" />
            <div className="dashboard-title">
                <div>
                    <span className="eyebrow">MAKE IT YOURS ✳</span>
                    <h1>Site appearance.</h1>
                    <p>Update your homepage, brand colors and logo.</p>
                </div>
                <Link className="outline-button" href="/admin">
                    ← Admin dashboard
                </Link>
            </div>
            <div className="dashboard-grid">
                <section className="dashboard-card">
                    <h2>Homepage content</h2>
                    <form
                        className="stack-form"
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.put('/admin/appearance');
                        }}
                    >
                        {textFields.map(([key, label, max]) => (
                            <label key={key}>
                                {label}
                                <input
                                    required
                                    maxLength={max}
                                    value={form.data[key]}
                                    onChange={(event) => form.setData(key, event.target.value)}
                                />
                                {form.errors[key] && <span className="field-error">{form.errors[key]}</span>}
                            </label>
                        ))}
                        {longFields.map(([key, label, max]) => (
                            <label key={key}>
                                {label}
                                <textarea
                                    required
                                    maxLength={max}
                                    rows={3}
                                    value={form.data[key]}
                                    onChange={(event) => form.setData(key, event.target.value)}
                                />
                                {form.errors[key] && <span className="field-error">{form.errors[key]}</span>}
                            </label>
                        ))}
                        <h2>Brand colors</h2>
                        <p className="muted">
                            Choose colors with enough contrast for text and buttons to remain readable.
                        </p>
                        <div className="form-row">
                            {colorFields.map(([key, label]) => (
                                <label key={key}>
                                    {label}
                                    <input
                                        type="color"
                                        value={form.data[key]}
                                        onChange={(event) => form.setData(key, event.target.value)}
                                    />
                                    {form.errors[key] && <span className="field-error">{form.errors[key]}</span>}
                                </label>
                            ))}
                        </div>
                        <button className="button button-dark" disabled={form.processing}>
                            Save appearance <span>↗</span>
                        </button>
                        {form.recentlySuccessful && <p role="status">Appearance saved.</p>}
                    </form>
                </section>
                <section className="dashboard-card">
                    <h2>Logo</h2>
                    <p className="muted">
                        Upload a PNG, JPEG or WebP image up to 2 MB. Without an image, the brand name is displayed as
                        text.
                    </p>
                    {site.logo_path && (
                        <img
                            className="logo-preview"
                            src={`/storage/${site.logo_path}`}
                            alt={`${site.brand_name} logo`}
                        />
                    )}
                    <form
                        ref={logoForm}
                        className="stack-form"
                        onSubmit={(event) => {
                            event.preventDefault();
                            logo.post('/admin/appearance/logo', {
                                forceFormData: true,
                                onSuccess: () => {
                                    logo.reset();
                                    logoForm.current?.reset();
                                },
                            });
                        }}
                    >
                        <label>
                            Logo image
                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                required
                                onChange={(event) => logo.setData('logo', event.target.files?.[0] ?? null)}
                            />
                            {logo.errors.logo && <span className="field-error">{logo.errors.logo}</span>}
                        </label>
                        <button className="button button-dark" disabled={logo.processing}>
                            Upload logo <span>↗</span>
                        </button>
                    </form>
                    {site.logo_path && (
                        <button
                            className="outline-button remove-logo"
                            type="button"
                            onClick={() => {
                                if (window.confirm('Remove the logo and use the text brand name?'))
                                    router.delete('/admin/appearance/logo');
                            }}
                        >
                            Remove logo
                        </button>
                    )}
                </section>
            </div>
        </StoreLayout>
    );
}
