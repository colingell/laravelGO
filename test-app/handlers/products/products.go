package products

import (
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type ProductForm struct {
	Name        string `json:"name"`
	Description string `json:"description"`
	PriceCents  int64  `json:"price_cents"`
	Color       string `json:"color"`
	Background  string `json:"background"`
	Design      string `json:"design"`
	Label       string `json:"label"`
}

func (f *ProductForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(100)),
		rule.Field(&f.Description, rule.Required, rule.Max(255)),
		rule.Field(&f.PriceCents, rule.Required, rule.Between(1, 10000000)),
		rule.Field(&f.Color, rule.Required, rule.Regex(`^#[0-9a-fA-F]{6}$`)),
		rule.Field(&f.Background, rule.Required, rule.Regex(`^#[0-9a-fA-F]{6}$`)),
		rule.Field(&f.Design, rule.Required, rule.In("planet", "flower", "sun", "orbit")),
		rule.Field(&f.Label, rule.Required, rule.Max(30)),
	)
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	form, err := r.Validate[ProductForm]()
	if err != nil {
		return web.Fail(err)
	}
	product := models.Product{Name: form.Name, Description: form.Description, PriceCents: form.PriceCents,
		Color: form.Color, Background: form.Background, Design: form.Design, Label: form.Label}
	if err := model.Create(r, &product); err != nil {
		return web.Fail(err)
	}
	return web.Redirect("/admin")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	product, err := model.FromRoute[models.Product](r, "product")
	if err != nil {
		return web.Fail(err)
	}
	form, err := r.Validate[ProductForm]()
	if err != nil {
		return web.Fail(err)
	}
	if err := model.Update(r, &product, db.Values{"name": form.Name, "description": form.Description,
		"price_cents": form.PriceCents, "color": form.Color, "background": form.Background, "design": form.Design, "label": form.Label}); err != nil {
		return web.Fail(err)
	}
	return web.Redirect("/admin")
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	product, err := model.FromRoute[models.Product](r, "product")
	if err != nil {
		return web.Fail(err)
	}
	if err := model.Delete(r, &product); err != nil {
		return web.Fail(err)
	}
	return web.Redirect("/admin")
}
