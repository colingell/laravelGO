import { Head, Link, useForm } from '@inertiajs/react';
import StoreLayout from '../../components/StoreLayout';
import type { Article, Paginator } from '../../types/content';

type Filters = { search: string; category: string; subcategory: string; tag: string };

export default function BlogIndex({
    posts,
    filters,
    categories,
    subcategories,
    subcategoriesByCategory,
    tags,
}: {
    posts: Paginator<Article>;
    filters: Filters;
    categories: string[];
    subcategories: string[];
    subcategoriesByCategory: Record<string, string[]>;
    tags: string[];
}) {
    const form = useForm<Filters>({ ...filters });
    return (
        <StoreLayout>
            <Head title="The journal" />
            <div className="dashboard-title">
                <div>
                    <span className="eyebrow">WORDS FROM OUR WORLD ✳</span>
                    <h1>The journal.</h1>
                    <p>Ideas, stories, and things worth sharing.</p>
                </div>
            </div>
            <form
                className="blog-filters"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.get('/blog', { preserveState: true });
                }}
            >
                <label>
                    Search articles
                    <input
                        type="search"
                        value={form.data.search}
                        onChange={(event) => form.setData('search', event.target.value)}
                        placeholder="Search articles..."
                    />
                </label>
                <label>
                    Category
                    <select
                        value={form.data.category}
                        onChange={(event) =>
                            form.setData((current) => ({ ...current, category: event.target.value, subcategory: '' }))
                        }
                    >
                        <option value="">All categories</option>
                        {categories.map((category) => (
                            <option key={category}>{category}</option>
                        ))}
                    </select>
                </label>
                <label>
                    Subcategory
                    <select
                        value={form.data.subcategory}
                        onChange={(event) => form.setData('subcategory', event.target.value)}
                    >
                        <option value="">All subcategories</option>
                        {(form.data.category ? (subcategoriesByCategory[form.data.category] ?? []) : subcategories).map(
                            (category) => (
                                <option key={category}>{category}</option>
                            ),
                        )}
                    </select>
                </label>
                <label>
                    Tag
                    <select value={form.data.tag} onChange={(event) => form.setData('tag', event.target.value)}>
                        <option value="">All tags</option>
                        {tags.map((tag) => (
                            <option key={tag}>{tag}</option>
                        ))}
                    </select>
                </label>
                <button className="button button-dark" disabled={form.processing}>
                    Search <span>↗</span>
                </button>
                <Link className="outline-button" href="/blog">
                    Clear filters
                </Link>
            </form>
            <p className="muted">
                {posts.total} {posts.total === 1 ? 'article' : 'articles'}
            </p>
            {posts.data.length === 0 ? (
                <p className="empty-state">No articles found. Try a different search or filter.</p>
            ) : (
                <div className="blog-grid">
                    {posts.data.map((post) => (
                        <article className="blog-card" key={post.id}>
                            <span className="eyebrow">
                                {post.category}
                                {post.subcategory ? ` / ${post.subcategory}` : ''}
                            </span>
                            <h2>
                                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                            </h2>
                            <p>{post.excerpt}</p>
                            <Link className="text-link" href={`/blog/${post.slug}`}>
                                READ THE STORY <span>↗</span>
                            </Link>
                        </article>
                    ))}
                </div>
            )}
            <nav className="blog-pagination" aria-label="Article pages">
                {posts.prev_page_url && <Link href={posts.prev_page_url}>← Previous</Link>}
                <span>
                    Page {posts.current_page} of {posts.last_page}
                </span>
                {posts.next_page_url && <Link href={posts.next_page_url}>Next →</Link>}
            </nav>
        </StoreLayout>
    );
}
