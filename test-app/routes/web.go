package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/account"
	"app/handlers/admin"
	"app/handlers/adminarticles"
	"app/handlers/appearance"
	"app/handlers/blog"
	"app/handlers/orders"
	"app/handlers/orderstatus"
	"app/handlers/products"
	"app/handlers/registrations"
	"app/handlers/sessions"
	"app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show)
	route.Get("/blog", blog.Index)
	route.Get("/blog/{slug}", blog.Show)

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", sessions.Create).Name("login")
		route.Post("/login", sessions.Store)
		route.Get("/register", registrations.Create)
		route.Post("/register", registrations.Store)
	})
	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Post("/logout", sessions.Destroy)
		route.Get("/dashboard", account.Show).Name("dashboard")
		route.Put("/dashboard", account.Update)
		route.Post("/orders", orders.Store)
		route.Get("/admin", admin.Show)
		route.Get("/admin/blog", adminarticles.Index)
		route.Post("/admin/articles", adminarticles.Store)
		route.Put("/admin/articles/{article}", adminarticles.Update)
		route.Delete("/admin/articles/{article}", adminarticles.Destroy)
		route.Get("/admin/appearance", appearance.Show)
		route.Put("/admin/appearance", appearance.Update)
		route.Post("/admin/appearance/logo", appearance.StoreLogo)
		route.Delete("/admin/appearance/logo", appearance.DestroyLogo)
		route.Post("/admin/products", products.Store)
		route.Put("/admin/products/{product}", products.Update)
		route.Delete("/admin/products/{product}", products.Destroy)
		route.Put("/admin/orders/{order}/status", orderstatus.Update)
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
