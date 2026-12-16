import type { CSSProperties } from 'react';

export type Site = {
    brand_name: string;
    logo_path: string | null;
    announcement: string;
    hero_kicker: string;
    hero_heading: string;
    hero_emphasis: string;
    hero_description: string;
    hero_button: string;
    shop_heading: string;
    shop_emphasis: string;
    shop_intro: string;
    about_heading: string;
    about_emphasis: string;
    about_body: string;
    footer_text: string;
    primary_color: string;
    accent_color: string;
    background_color: string;
};

export type Article = {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    body: string;
    category: string;
    subcategory: string;
    tags: string;
    published_at: string | null;
};

export type Paginator<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export function siteStyle(site: Site): CSSProperties & {
    '--brand-primary': string;
    '--brand-accent': string;
    '--brand-background': string;
} {
    return {
        '--brand-primary': site.primary_color,
        '--brand-accent': site.accent_color,
        '--brand-background': site.background_color,
    };
}
