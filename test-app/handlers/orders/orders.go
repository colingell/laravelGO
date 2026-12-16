package orders

import (
	"context"
	"errors"

	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type Checkout struct {
	Items []Item `json:"items"`
}
type Item struct {
	ProductID int64  `json:"product_id"`
	Size      string `json:"size"`
	Quantity  int    `json:"quantity"`
}

func (f *Checkout) Rules() validation.Rules {
	return validation.For(f, rule.Field(&f.Items, rule.Required, rule.Max(50)))
}
func (f *Item) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.ProductID, rule.Required, rule.Min(1)),
		rule.Field(&f.Size, rule.Required, rule.In("S", "M", "L", "XL", "XXL")),
		rule.Field(&f.Quantity, rule.Required, rule.Between(1, 99)),
	)
}

var errUnavailable = errors.New("product is no longer available")

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[Checkout]()
	if err != nil {
		return web.Fail(err)
	}
	userID := models.CurrentUser(r).ID
	err = db.Transaction(r, func(ctx context.Context) error {
		order := models.Order{UserID: userID, Status: "pending"}
		items := make([]models.OrderItem, 0, len(form.Items))
		for _, item := range form.Items {
			product, err := model.Find[models.Product](ctx, item.ProductID)
			if db.IsNotFound(err) {
				return errUnavailable
			}
			if err != nil {
				return err
			}
			order.TotalCents += product.PriceCents * int64(item.Quantity)
			items = append(items, models.OrderItem{Name: product.Name, Size: item.Size, Quantity: item.Quantity, PriceCents: product.PriceCents})
		}
		if err := model.Create(ctx, &order); err != nil {
			return err
		}
		for i := range items {
			items[i].OrderID = order.ID
			if err := model.Create(ctx, &items[i]); err != nil {
				return err
			}
		}
		return nil
	})
	if errors.Is(err, errUnavailable) {
		return web.Invalid("items", "A product in your bag is no longer available. Refresh and try again.")
	}
	if err != nil {
		return web.Fail(err)
	}
	return web.Redirect("/dashboard")
}
