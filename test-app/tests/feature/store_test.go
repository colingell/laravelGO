package feature_test

import (
	"fmt"
	"net/url"
	"testing"

	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestCustomerCanRegisterSignOutAndSignIn(t *testing.T) {
	client := tests.New(t)
	client.Post("/register", url.Values{
		"name": {"Shopper"}, "email": {"Shopper@example.com"}, "password": {"secure-pass-123"}, "password_confirmation": {"secure-pass-123"},
	}).AssertRedirect("/dashboard")
	client.Get("/dashboard").AssertOK().AssertInertia("Dashboard").AssertProp("user.name", "Shopper").AssertProp("user.email", "shopper@example.com")
	client.Post("/logout", nil).AssertRedirect("/")
	client.Get("/dashboard").AssertRedirect("/login")
	client.Post("/login", url.Values{"email": {"shopper@example.com"}, "password": {"secure-pass-123"}}).AssertRedirect("/dashboard")
}

func TestAdminRoutesRequireAnAdministrator(t *testing.T) {
	client := tests.New(t)
	client.Get("/admin").AssertRedirect("/login")
	client.Post("/orders", nil).AssertRedirect("/login")
	user := client.Create(factories.User)
	customer := client.ActingAs(&user)
	customer.Get("/admin").AssertForbidden()
	customer.PostJSON("/admin/products", map[string]any{}).AssertForbidden()
	customer.PutJSON("/admin/products/1", map[string]any{}).AssertForbidden()
	customer.Delete("/admin/products/1").AssertForbidden()
	customer.PutJSON("/admin/orders/1/status", map[string]any{"status": "fulfilled"}).AssertForbidden()
}

func TestAdministratorManagesProductsShownInStore(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(user *models.User) { user.IsAdmin = true })
	client = client.ActingAs(&admin)
	form := url.Values{
		"name": {"Space Tee"}, "description": {"A comfy tee"}, "price_cents": {"2500"},
		"color": {"#ffffff"}, "background": {"#123456"}, "design": {"planet"}, "label": {"HELLO"},
	}
	client.Post("/admin/products", form).AssertRedirect("/admin")
	product, err := model.Query[models.Product]().WhereEq("name", "Space Tee").First(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	client.Get("/").AssertOK().AssertInertia("Welcome").AssertProp("products.0.name", "Space Tee")
	form.Set("name", "New Space Tee")
	client.Put(fmt.Sprintf("/admin/products/%d", product.ID), form).AssertRedirect("/admin")
	client.AssertDatabaseHas("products", db.Values{"id": product.ID, "name": "New Space Tee"})
	client.Delete(fmt.Sprintf("/admin/products/%d", product.ID)).AssertRedirect("/admin")
	client.AssertDatabaseMissing("products", db.Values{"id": product.ID})
}

func TestDemoOrderUsesServerPriceAndIsPrivate(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)
	other := client.Create(factories.User)
	product := models.Product{Name: "Planet Tee", Description: "Cream", PriceCents: 3200, Color: "#ffffff", Background: "#abcdef", Design: "planet", Label: "HELLO"}
	if err := model.Create(client.Context(), &product); err != nil {
		t.Fatal(err)
	}
	customer := client.ActingAs(&user)
	customer.PostJSON("/orders", map[string]any{"items": []map[string]any{{"product_id": product.ID, "size": "L", "quantity": 2, "price_cents": 1}}}).AssertRedirect("/dashboard")
	order, err := model.Query[models.Order]().WhereEq("user_id", user.ID).First(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	if order.TotalCents != 6400 || order.Status != "pending" {
		t.Fatalf("unexpected demo order: %#v", order)
	}
	client.AssertDatabaseHas("order_items", db.Values{"order_id": order.ID, "name": "Planet Tee", "size": "L", "quantity": 2, "price_cents": 3200})
	customer.Get("/dashboard").AssertOK().AssertInertia("Dashboard").AssertProp("orders.0.id", order.ID)
	client.ActingAs(&other).Get("/dashboard").AssertOK().AssertInertia("Dashboard").AssertPropMissing("orders.0.id")
	customer.PostJSON("/orders", map[string]any{"items": []map[string]any{{"product_id": product.ID, "size": "L", "quantity": 0}}}).AssertUnprocessable()
	customer.PostJSON("/orders", map[string]any{"items": []map[string]any{
		{"product_id": product.ID, "size": "L", "quantity": 1},
		{"product_id": product.ID + 100000, "size": "M", "quantity": 1},
	}}).AssertUnprocessable()
	client.AssertDatabaseCount("orders", 1)
}

func TestAdminOrderMetricsAndSnapshots(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(user *models.User) { user.IsAdmin = true })
	customer := client.Create(factories.User)
	product := models.Product{Name: "Planet Tee", Description: "Cream", PriceCents: 3200, Color: "#ffffff", Background: "#abcdef", Design: "planet", Label: "HELLO"}
	if err := model.Create(client.Context(), &product); err != nil {
		t.Fatal(err)
	}
	client.ActingAs(&customer).PostJSON("/orders", map[string]any{"items": []map[string]any{{"product_id": product.ID, "size": "M", "quantity": 1}}}).AssertRedirect("/dashboard")
	order, err := model.Query[models.Order]().WhereEq("user_id", customer.ID).First(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	manager := client.ActingAs(&admin)
	manager.Get("/admin").AssertOK().AssertInertia("Admin").AssertProp("metrics.total_cents", 3200).AssertProp("metrics.pending", 1)
	manager.Put(fmt.Sprintf("/admin/orders/%d/status", order.ID), url.Values{"status": {"cancelled"}}).AssertRedirect("/admin")
	manager.Delete(fmt.Sprintf("/admin/products/%d", product.ID)).AssertRedirect("/admin")
	manager.Get("/admin").AssertOK().AssertInertia("Admin").AssertProp("metrics.total_cents", 0).AssertProp("orders.0.items.0.name", "Planet Tee")
}
