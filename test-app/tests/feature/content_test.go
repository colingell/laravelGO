package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/laraveltest"
	"go.laravel.com/model"
	"go.laravel.com/webtest"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestContentManagementRequiresAdmin(t *testing.T) {
	client := tests.New(t)
	client.Get("/admin/blog").AssertRedirect("/login")
	client.Get("/admin/appearance").AssertRedirect("/login")
	user := client.Create(factories.User)
	customer := client.ActingAs(&user)
	customer.Get("/admin/blog").AssertForbidden()
	customer.PostJSON("/admin/articles", map[string]any{}).AssertForbidden()
	customer.PutJSON("/admin/articles/1", map[string]any{}).AssertForbidden()
	customer.Delete("/admin/articles/1").AssertForbidden()
	customer.Get("/admin/appearance").AssertForbidden()
	customer.PutJSON("/admin/appearance", map[string]any{}).AssertForbidden()
	customer.Upload("/admin/appearance/logo", nil, webtest.FakeImage("logo", "logo.png", 8, 8)).AssertForbidden()
	customer.Delete("/admin/appearance/logo").AssertForbidden()
}

func TestArticlesCanBeDraftedPublishedEditedAndDeleted(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(user *models.User) { user.IsAdmin = true })
	manager := client.ActingAs(&admin)
	form := map[string]any{
		"title": "A story", "slug": "a-story", "excerpt": "A short story", "body": "Hello\nworld",
		"category": "Stories", "subcategory": "Studio", "tags": "style, planet", "published": false,
	}
	manager.PostJSON("/admin/articles", form).AssertRedirect("/admin/blog")
	article, err := model.Query[models.Article]().WhereEq("slug", "a-story").First(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	client.Get("/blog/a-story").AssertNotFound()
	client.Get("/blog").AssertOK().AssertInertia("Blog/Index").AssertProp("posts.total", 0)
	form["published"] = true
	manager.PutJSON(fmt.Sprintf("/admin/articles/%d", article.ID), form).AssertRedirect("/admin/blog")
	client.Get("/blog/a-story").AssertOK().AssertInertia("Blog/Show").AssertProp("post.body", "Hello\nworld")
	client.Get("/blog?category=Stories&subcategory=Studio&tag=planet").AssertOK().AssertProp("posts.total", 1)
	form["slug"] = "another-story"
	form["published"] = false
	manager.PutJSON(fmt.Sprintf("/admin/articles/%d", article.ID), form).AssertRedirect("/admin/blog")
	client.Get("/blog/another-story").AssertNotFound()
	manager.Delete(fmt.Sprintf("/admin/articles/%d", article.ID)).AssertRedirect("/admin/blog")
	client.AssertDatabaseCount("articles", 0)
}

func TestBlogSearchFiltersAndPaginationOnlyIncludePublishedArticles(t *testing.T) {
	client := tests.New(t)
	now := date.Now(client.Context())
	for i := range 12 {
		post := models.Article{Title: fmt.Sprintf("Cotton story %02d", i), Slug: fmt.Sprintf("story-%d", i),
			Excerpt: "Soft tees", Body: "Planet details", Category: "Style", Subcategory: "Tees", Tags: "cotton,planet", PublishedAt: &now}
		if err := model.Create(client.Context(), &post); err != nil {
			t.Fatal(err)
		}
	}
	draft := models.Article{Title: "Cotton secret", Slug: "secret", Excerpt: "Private", Body: "Hidden", Category: "Private", Subcategory: "", Tags: "secret"}
	if err := model.Create(client.Context(), &draft); err != nil {
		t.Fatal(err)
	}
	client.Get("/blog?search=cOtToN&category=Style&subcategory=Tees&tag=planet").
		AssertOK().AssertInertia("Blog/Index").AssertProp("posts.total", 12).AssertProp("posts.last_page", 2).
		AssertProp("categories", []string{"Style"})
	client.Get("/blog?search=cotton&category=Style&page=2").
		AssertOK().AssertProp("posts.total", 12).AssertProp("posts.current_page", 2)
	client.Get("/blog?search="+url.QueryEscape("%")).AssertOK().AssertProp("posts.total", 0)
	client.Get("/blog?tag=plan").AssertOK().AssertProp("posts.total", 0)
	client.Get("/blog/secret").AssertNotFound()
}

func TestBlogSubcategoryOptionsFollowPublishedCategories(t *testing.T) {
	client := tests.New(t)
	now := date.Now(client.Context())
	for _, post := range []models.Article{
		{Title: "Tees", Slug: "tees", Excerpt: "Tees", Body: "Tees", Category: "Style", Subcategory: "Tees", PublishedAt: &now},
		{Title: "Studio", Slug: "studio", Excerpt: "Studio", Body: "Studio", Category: "Stories", Subcategory: "Behind the scenes", PublishedAt: &now},
		{Title: "Draft", Slug: "draft", Excerpt: "Draft", Body: "Draft", Category: "Stories", Subcategory: "Private"},
	} {
		if err := model.Create(client.Context(), &post); err != nil {
			t.Fatal(err)
		}
	}
	client.Get("/blog?category=Style").AssertOK().
		AssertProp("subcategoriesByCategory.Style", []string{"Tees"}).
		AssertProp("subcategoriesByCategory.Stories", []string{"Behind the scenes"})
}

func TestAppearanceUpdatesAndLogoUpload(t *testing.T) {
	client := tests.New(t, laraveltest.FakeDisk("public"))
	admin := client.Create(factories.User, func(user *models.User) { user.IsAdmin = true })
	manager := client.ActingAs(&admin)
	form := map[string]any{
		"brand_name": "Orbit Tees", "announcement": "Welcome", "hero_kicker": "Hello", "hero_heading": "Our tees",
		"hero_emphasis": "For everyone", "hero_description": "A new description", "hero_button": "Shop now",
		"shop_heading": "Great tees", "shop_emphasis": "For you", "shop_intro": "Find a tee",
		"about_heading": "Our story", "about_emphasis": "Begins here", "about_body": "Our story", "footer_text": "Goodbye",
		"primary_color": "#123456", "accent_color": "#654321", "background_color": "#abcdef",
	}
	manager.PutJSON("/admin/appearance", form).AssertRedirect("/admin/appearance")
	client.Get("/").AssertOK().AssertInertia("Welcome").AssertProp("site.brand_name", "Orbit Tees").AssertProp("site.primary_color", "#123456")
	form["primary_color"] = "red"
	manager.PutJSON("/admin/appearance", form).AssertUnprocessable()
	client.AssertDatabaseHas("site_settings", db.Values{"id": 1, "primary_color": "#123456"})

	manager.Upload("/admin/appearance/logo", nil, webtest.FakeImage("logo", "logo.png", 16, 16)).AssertRedirect("/admin/appearance")
	site, err := model.Find[models.SiteSetting](client.Context(), 1)
	if err != nil || site.LogoPath == nil {
		t.Fatalf("logo path not saved: %v", err)
	}
	path := *site.LogoPath
	client.Disk("public").AssertExists(path)
	client.Get("/storage/" + path).AssertOK()
	manager.Upload("/admin/appearance/logo", nil, webtest.FakeFile("logo", "bad.png", 1)).AssertInvalid("logo")
	client.Disk("public").AssertExists(path)
	client.Get("/").AssertProp("site.logo_path", path)
	manager.Upload("/admin/appearance/logo", nil, webtest.FakeImage("logo", "replacement.png", 16, 16)).AssertRedirect("/admin/appearance")
	replacement, err := model.Find[models.SiteSetting](client.Context(), 1)
	if err != nil || replacement.LogoPath == nil || *replacement.LogoPath == path {
		t.Fatalf("replacement logo path not saved: %v", err)
	}
	client.Disk("public").AssertMissing(path)
	client.Disk("public").AssertExists(*replacement.LogoPath)
	manager.Delete("/admin/appearance/logo").AssertRedirect("/admin/appearance")
	client.Disk("public").AssertMissing(*replacement.LogoPath)
	client.Get("/").AssertProp("site.logo_path", nil)
}
