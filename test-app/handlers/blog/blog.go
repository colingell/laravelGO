package blog

import (
	"net/url"
	"sort"
	"strings"

	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type Filters struct {
	Search      string `json:"search"`
	Category    string `json:"category"`
	Subcategory string `json:"subcategory"`
	Tag         string `json:"tag"`
}

func (f *Filters) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Search, rule.Max(100)),
		rule.Field(&f.Category, rule.Max(80)),
		rule.Field(&f.Subcategory, rule.Max(80)),
		rule.Field(&f.Tag, rule.Max(50)),
	)
}

type taxonomy struct {
	Category    string `json:"category"`
	Subcategory string `json:"subcategory"`
	Tags        string `json:"tags"`
}

func Index(r *web.Request) *web.Response {
	filters, err := r.Query[Filters]()
	if err != nil {
		return web.Fail(err)
	}
	query := model.Query[models.Article]().WhereNotNull("published_at")
	if filters.Search != "" {
		term := "%" + escapeLike(strings.ToLower(strings.TrimSpace(filters.Search))) + "%"
		query = query.WhereRaw(`(lower(title) LIKE ? ESCAPE '\' OR lower(excerpt) LIKE ? ESCAPE '\' OR lower(body) LIKE ? ESCAPE '\')`, term, term, term)
	}
	if filters.Category != "" {
		query = query.WhereEq("category", filters.Category)
	}
	if filters.Subcategory != "" {
		query = query.WhereEq("subcategory", filters.Subcategory)
	}
	if filters.Tag != "" {
		query = query.WhereRaw(`(',' || tags || ',') LIKE ? ESCAPE '\'`, "%,"+escapeLike(strings.ToLower(filters.Tag))+",%")
	}
	posts, err := query.Latest("published_at").Latest("id").Paginate(r, r.Page(9))
	if err != nil {
		return web.Fail(err)
	}
	taxonomies, err := db.Select[taxonomy](r, "select distinct category, subcategory, tags from articles where published_at is not null")
	if err != nil {
		return web.Fail(err)
	}
	categories, subcategories, tags := map[string]bool{}, map[string]bool{}, map[string]bool{}
	subcategoriesByCategory := map[string]map[string]bool{}
	for _, entry := range taxonomies {
		if entry.Category != "" {
			categories[entry.Category] = true
		}
		if entry.Subcategory != "" {
			subcategories[entry.Subcategory] = true
			if subcategoriesByCategory[entry.Category] == nil {
				subcategoriesByCategory[entry.Category] = map[string]bool{}
			}
			subcategoriesByCategory[entry.Category][entry.Subcategory] = true
		}
		for _, tag := range strings.Split(entry.Tags, ",") {
			if tag != "" {
				tags[tag] = true
			}
		}
	}
	groupedSubcategories := map[string][]string{}
	for category, values := range subcategoriesByCategory {
		groupedSubcategories[category] = sortedKeys(values)
	}
	return inertia.Render("Blog/Index", inertia.Props{
		"posts":   posts.Appends(url.Values{"search": {filters.Search}, "category": {filters.Category}, "subcategory": {filters.Subcategory}, "tag": {filters.Tag}}),
		"filters": filters, "categories": sortedKeys(categories), "subcategories": sortedKeys(subcategories),
		"subcategoriesByCategory": groupedSubcategories, "tags": sortedKeys(tags),
	})
}

func Show(r *web.Request) *web.Response {
	post, err := model.Query[models.Article]().WhereNotNull("published_at").WhereEq("slug", r.PathValue("slug")).First(r)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("Blog/Show", inertia.Props{"post": post})
}

func escapeLike(value string) string {
	return strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`).Replace(value)
}

func sortedKeys(values map[string]bool) []string {
	keys := make([]string, 0, len(values))
	for key := range values {
		keys = append(keys, key)
	}
	sort.Strings(keys)
	return keys
}
