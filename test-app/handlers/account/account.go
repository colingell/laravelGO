package account

import (
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type Profile struct {
	Name string `json:"name"`
}

func (f *Profile) Rules() validation.Rules {
	return validation.For(f, rule.Field(&f.Name, rule.Required, rule.Max(100)))
}

func Show(r *web.Request) *web.Response {
	user := models.CurrentUser(r)
	orders, err := model.Query[models.Order]().WhereEq("user_id", user.ID).With("items").Latest("id").Limit(100).Get(r)
	if err != nil {
		return web.Fail(err)
	}
	return inertia.Render("Dashboard", inertia.Props{"user": user, "orders": orders})
}

func Update(r *web.Request) *web.Response {
	form, err := r.Validate[Profile]()
	if err != nil {
		return web.Fail(err)
	}
	user := models.CurrentUser(r)
	if err := model.Update(r, user, db.Values{"name": form.Name}); err != nil {
		return web.Fail(err)
	}
	return web.Redirect("/dashboard")
}
