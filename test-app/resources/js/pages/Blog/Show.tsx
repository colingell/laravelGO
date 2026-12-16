import { Head, Link } from '@inertiajs/react';
import StoreLayout from '../../components/StoreLayout';
import type { Article } from '../../types/content';

export default function BlogShow({ post }: { post: Article }) {
    return (
        <StoreLayout>
            <Head title={post.title}>
                <meta name="description" content={post.excerpt} />
            </Head>
            <article className="article-content">
                <Link href="/blog" className="text-link">
                    ← BACK TO THE JOURNAL
                </Link>
                <p className="eyebrow">
                    {post.category}
                    {post.subcategory ? ` / ${post.subcategory}` : ''}
                </p>
                <h1>{post.title}</h1>
                {post.published_at && <p className="muted">{new Date(post.published_at).toLocaleDateString()}</p>}
                <p className="article-intro">{post.excerpt}</p>
                <div className="article-body">{post.body}</div>
                {post.tags && (
                    <div className="article-tags">
                        {post.tags.split(',').map((tag) => (
                            <Link key={tag} href={`/blog?tag=${encodeURIComponent(tag)}`}>
                                #{tag}
                            </Link>
                        ))}
                    </div>
                )}
            </article>
        </StoreLayout>
    );
}
