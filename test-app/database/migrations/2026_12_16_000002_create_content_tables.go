package migrations

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/schema"
)

func createContentTables(ctx context.Context) error {
	if err := schema.Create(ctx, "articles", func(table *schema.Blueprint) {
		table.ID()
		table.String("title")
		table.String("slug").Unique()
		table.Text("excerpt")
		table.Text("body")
		table.String("category")
		table.String("subcategory")
		table.String("tags")
		table.Timestamp("published_at").Nullable()
		table.Timestamps()
		table.Index("published_at", "id")
	}); err != nil {
		return err
	}
	if err := schema.Create(ctx, "site_settings", func(table *schema.Blueprint) {
		table.ID()
		table.String("brand_name")
		table.String("logo_path").Nullable()
		table.String("announcement")
		table.String("hero_kicker")
		table.String("hero_heading")
		table.String("hero_emphasis")
		table.Text("hero_description")
		table.String("hero_button")
		table.String("shop_heading")
		table.String("shop_emphasis")
		table.Text("shop_intro")
		table.String("about_heading")
		table.String("about_emphasis")
		table.Text("about_body")
		table.Text("footer_text")
		table.String("primary_color")
		table.String("accent_color")
		table.String("background_color")
	}); err != nil {
		return err
	}
	return db.Table("site_settings").Insert(ctx, db.Values{
		"id": 1, "brand_name": "Wonky Planet",
		"announcement": "A LITTLE LESS ORDINARY. A LOT MORE YOU. ✳ WELCOME TO WONKY PLANET",
		"hero_kicker":  "NOT YOUR AVERAGE T-SHIRT SHOP", "hero_heading": "A little off-center.", "hero_emphasis": "A lot more fun.",
		"hero_description": "For the wonderfully weird, the daydreamers, and the people who never quite color inside the lines.",
		"hero_button":      "Find your new favorite", "shop_heading": "Tees with a", "shop_emphasis": "little personality.",
		"shop_intro": "Meet the tees that get you. Pick a favorite (or a few).", "about_heading": "Normal is", "about_emphasis": "overrated.",
		"about_body":  "We think getting dressed should feel a little less serious and a lot more like you. So welcome in, make yourself at home, and let your wonderfully wonky side out.",
		"footer_text": "A little world of good tees and even better energy.", "primary_color": "#34284c",
		"accent_color": "#7653a6", "background_color": "#f9f7ef",
	})
}
