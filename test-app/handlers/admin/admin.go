package admin

import (
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

func Show(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	products, err := model.Query[models.Product]().OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}
	orders, err := model.Query[models.Order]().With("items", "user").Latest("id").Limit(100).Get(r)
	if err != nil {
		return web.Fail(err)
	}
	orderCount, err := db.Table("orders").Count(r)
	if err != nil {
		return web.Fail(err)
	}
	pending, err := db.Table("orders").WhereEq("status", "pending").Count(r)
	if err != nil {
		return web.Fail(err)
	}
	total, err := db.Table("orders").Where("status", "!=", "cancelled").Sum[int64](r, "total_cents")
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("Admin", inertia.Props{
		"products": products, "orders": orders,
		"metrics": map[string]any{"orders": orderCount, "pending": pending, "total_cents": total},
	})
}
