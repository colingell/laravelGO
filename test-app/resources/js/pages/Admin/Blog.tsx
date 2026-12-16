import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import StoreLayout from '../../components/StoreLayout';
import type { Article, Paginator } from '../../types/content';

export default function AdminBlog({ posts }: { posts: Paginator<Article> }) {
    const [editing, setEditing] = useState<Article | null>(null);
    const [key, setKey] = useState(0);
    function edit(post: Article | null) {
        setEditing(post);
        setKey((value) => value + 1);
        document.getElementById('article-editor')?.scrollIntoView({ behavior: 'smooth' });
    }
    return (
        <StoreLayout>
            <Head title="Manage journal" />
            <div className="dashboard-title">
                <div>
                    <span className="eyebrow">CONTENT STUDIO ✳</span>
                    <h1>Manage the journal.</h1>
                    <p>Draft, publish, and organize articles.</p>
                </div>
                <Link className="outline-button" href="/admin">
                    ← Admin dashboard
                </Link>
            </div>
            <div className="admin-grid">
                <section className="dashboard-card">
                    <div className="card-title">
                        <h2>Articles</h2>
                        <button className="outline-button" type="button" onClick={() => edit(null)}>
                            + New article
                        </button>
                    </div>
                    {posts.data.length === 0 ? (
                        <p className="empty-state">No articles yet. Create your first story.</p>
                    ) : (
                        posts.data.map((post) => (
                            <div className="admin-product" key={post.id}>
                                <div>
                                    <strong>{post.title}</strong>
                                    <p className="muted">
                                        {post.category} · {post.published_at ? 'Published' : 'Draft'}
                                    </p>
                                </div>
                                <div className="admin-actions">
                                    <button type="button" onClick={() => edit(post)}>
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (window.confirm(`Delete "${post.title}"?`))
                                                router.delete(`/admin/articles/${post.id}`);
                                        }}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                    <nav className="blog-pagination" aria-label="Admin article pages">
                        {posts.prev_page_url && <Link href={posts.prev_page_url}>← Previous</Link>}
                        <span>
                            Page {posts.current_page} of {posts.last_page}
                        </span>
                        {posts.next_page_url && <Link href={posts.next_page_url}>Next →</Link>}
                    </nav>
                </section>
                <section className="dashboard-card" id="article-editor">
                    <span className="eyebrow">YOUR STORY</span>
                    <h2>{editing ? 'Edit article' : 'New article'}</h2>
                    <ArticleForm key={key} article={editing} onDone={() => edit(null)} />
                </section>
            </div>
        </StoreLayout>
    );
}

function ArticleForm({ article, onDone }: { article: Article | null; onDone: () => void }) {
    const form = useForm({
        title: article?.title ?? '',
        slug: article?.slug ?? '',
        excerpt: article?.excerpt ?? '',
        body: article?.body ?? '',
        category: article?.category ?? '',
        subcategory: article?.subcategory ?? '',
        tags: article?.tags ?? '',
        published: article?.published_at != null,
    });
    function submit(event: React.FormEvent) {
        event.preventDefault();
        if (article) form.put(`/admin/articles/${article.id}`, { onSuccess: onDone });
        else form.post('/admin/articles', { onSuccess: onDone });
    }
    return (
        <form className="stack-form" onSubmit={submit}>
            <label>
                Title
                <input
                    required
                    maxLength={160}
                    value={form.data.title}
                    onChange={(event) => form.setData('title', event.target.value)}
                />
                {form.errors.title && <span className="field-error">{form.errors.title}</span>}
            </label>
            <label>
                URL slug
                <input
                    required
                    maxLength={160}
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    value={form.data.slug}
                    onChange={(event) => form.setData('slug', event.target.value)}
                    placeholder="my-story"
                />
                {form.errors.slug && <span className="field-error">{form.errors.slug}</span>}
            </label>
            <label>
                Excerpt
                <textarea
                    required
                    maxLength={500}
                    rows={3}
                    value={form.data.excerpt}
                    onChange={(event) => form.setData('excerpt', event.target.value)}
                />
                {form.errors.excerpt && <span className="field-error">{form.errors.excerpt}</span>}
            </label>
            <label>
                Article text
                <textarea
                    required
                    maxLength={50000}
                    rows={12}
                    value={form.data.body}
                    onChange={(event) => form.setData('body', event.target.value)}
                />
                {form.errors.body && <span className="field-error">{form.errors.body}</span>}
            </label>
            <p className="muted">Plain text. Line breaks are preserved.</p>
            <label>
                Category
                <input
                    required
                    maxLength={80}
                    value={form.data.category}
                    onChange={(event) => form.setData('category', event.target.value)}
                />
                {form.errors.category && <span className="field-error">{form.errors.category}</span>}
            </label>
            <label>
                Subcategory
                <input
                    maxLength={80}
                    value={form.data.subcategory}
                    onChange={(event) => form.setData('subcategory', event.target.value)}
                />
                {form.errors.subcategory && <span className="field-error">{form.errors.subcategory}</span>}
            </label>
            <label>
                Tags (comma-separated, lowercase words or hyphens)
                <input
                    maxLength={255}
                    value={form.data.tags}
                    onChange={(event) => form.setData('tags', event.target.value)}
                    placeholder="style,behind-the-scenes"
                />
                {form.errors.tags && <span className="field-error">{form.errors.tags}</span>}
            </label>
            <label className="checkbox-label">
                <input
                    type="checkbox"
                    checked={form.data.published}
                    onChange={(event) => form.setData('published', event.target.checked)}
                />{' '}
                Publish this article
            </label>
            <button className="button button-dark" disabled={form.processing}>
                {article ? 'Save article' : 'Create article'} <span>↗</span>
            </button>
            {article && (
                <button className="outline-button" type="button" onClick={onDone}>
                    Cancel editing
                </button>
            )}
        </form>
    );
}
