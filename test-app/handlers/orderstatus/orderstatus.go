package orderstatus

import (
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type Status struct {
	Status string `json:"status"`
}

func (f *Status) Rules() validation.Rules {
	return validation.For(f, rule.Field(&f.Status, rule.Required, rule.In("pending", "fulfilled", "cancelled")))
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	order, err := model.FromRoute[models.Order](r, "order")
	if err != nil {
		return web.Fail(err)
	}
	form, err := r.Validate[Status]()
	if err != nil {
		return web.Fail(err)
	}
	if err := model.Update(r, &order, db.Values{"status": form.Status}); err != nil {
		return web.Fail(err)
	}
	return web.Redirect("/admin")
}
