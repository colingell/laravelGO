package adminarticles

import (
	"strings"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type ArticleForm struct {
	Title       string `json:"title"`
	Slug        string `json:"slug" transform:"lowercase"`
	Excerpt     string `json:"excerpt"`
	Body        string `json:"body"`
	Category    string `json:"category"`
	Subcategory string `json:"subcategory"`
	Tags        string `json:"tags" transform:"lowercase"`
	Published   bool   `json:"published"`
}

func (f *ArticleForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(160)),
		rule.Field(&f.Slug, rule.Required, rule.Max(160), rule.Regex(`^[a-z0-9]+(?:-[a-z0-9]+)*$`)),
		rule.Field(&f.Excerpt, rule.Required, rule.Max(500)),
		rule.Field(&f.Body, rule.Required, rule.Max(50000)),
		rule.Field(&f.Category, rule.Required, rule.Max(80)),
		rule.Field(&f.Subcategory, rule.Max(80)),
		rule.Field(&f.Tags, rule.Max(255), rule.Regex(`^[a-z0-9-]+(?:\s*,\s*[a-z0-9-]+)*$`)),
	)
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	posts, err := model.Query[models.Article]().Latest("id").Paginate(r, r.Page(20))
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("Admin/Blog", inertia.Props{"posts": posts})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	form, err := r.Validate[ArticleForm]()
	if err != nil {
		return web.Fail(err)
	}
	article := models.Article{Title: form.Title, Slug: form.Slug, Excerpt: form.Excerpt, Body: form.Body,
		Category: form.Category, Subcategory: form.Subcategory, Tags: normalizeTags(form.Tags)}
	if form.Published {
		now := date.Now(r)
		article.PublishedAt = &now
	}
	if err := model.Create(r, &article); err != nil {
		if db.IsUniqueViolation(err) {
			return web.Invalid("slug", "That article URL is already in use.")
		}
		return web.Fail(err)
	}
	return web.Redirect("/admin/blog")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	article, err := model.FromRoute[models.Article](r, "article")
	if err != nil {
		return web.Fail(err)
	}
	form, err := r.Validate[ArticleForm]()
	if err != nil {
		return web.Fail(err)
	}
	publishedAt := article.PublishedAt
	if !form.Published {
		publishedAt = nil
	} else if publishedAt == nil {
		now := date.Now(r)
		publishedAt = &now
	}
	err = model.Update(r, &article, db.Values{"title": form.Title, "slug": form.Slug, "excerpt": form.Excerpt,
		"body": form.Body, "category": form.Category, "subcategory": form.Subcategory, "tags": normalizeTags(form.Tags), "published_at": publishedAt})
	if db.IsUniqueViolation(err) {
		return web.Invalid("slug", "That article URL is already in use.")
	}
	if err != nil {
		return web.Fail(err)
	}
	return web.Redirect("/admin/blog")
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	article, err := model.FromRoute[models.Article](r, "article")
	if err != nil {
		return web.Fail(err)
	}
	if err := model.Delete(r, &article); err != nil {
		return web.Fail(err)
	}
	return web.Redirect("/admin/blog")
}

func normalizeTags(value string) string {
	var tags []string
	for _, tag := range strings.Split(value, ",") {
		if tag = strings.TrimSpace(tag); tag != "" {
			tags = append(tags, tag)
		}
	}
	return strings.Join(tags, ",")
}
