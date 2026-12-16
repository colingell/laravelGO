package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func addStoreTables(ctx context.Context) error {
	if err := schema.Alter(ctx, "users", func(table *schema.Blueprint) {
		table.Boolean("is_admin").Default(false)
	}); err != nil {
		return err
	}
	if err := schema.Create(ctx, "products", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.Text("description")
		table.BigInteger("price_cents")
		table.String("color")
		table.String("background")
		table.String("design")
		table.String("label")
		table.Timestamps()
	}); err != nil {
		return err
	}
	if err := schema.Create(ctx, "orders", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("user_id").Constrained()
		table.String("status")
		table.BigInteger("total_cents")
		table.Timestamps()
		table.Index("user_id")
	}); err != nil {
		return err
	}
	return schema.Create(ctx, "order_items", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("order_id").Constrained().CascadeOnDelete()
		table.String("name")
		table.String("size")
		table.Integer("quantity")
		table.BigInteger("price_cents")
		table.Timestamps()
	})
}
