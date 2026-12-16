package welcome

import (
	laravel "go.laravel.com"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	products, err := model.Query[models.Product]().OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("Welcome", inertia.Props{"laravelVersion": laravel.Version, "products": products})
}
