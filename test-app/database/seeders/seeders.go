package seeders

import (
	"context"

	laravel "go.laravel.com"
	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database, WithoutEvents: true},
	{Name: "products", Run: products, WithoutEvents: true},
}

func products(ctx context.Context) error {
	samples := []models.Product{
		{Name: "The Wonky Planet Tee", Description: "Vintage cream / relaxed fit", PriceCents: 3200, Color: "#f5efdf", Background: "#d3c4f1", Design: "planet", Label: "A LITTLE WONKY"},
		{Name: "Growing Sideways Tee", Description: "Washed lilac / relaxed fit", PriceCents: 3200, Color: "#c4b5e3", Background: "#f8dfaf", Design: "flower", Label: "GOOD VIBES"},
		{Name: "Sunny Disposition Tee", Description: "Butter yellow / relaxed fit", PriceCents: 3400, Color: "#f4da89", Background: "#f1bcb0", Design: "sun", Label: "A LITTLE BRIGHTER"},
		{Name: "Out of Office Tee", Description: "Faded black / relaxed fit", PriceCents: 3400, Color: "#454249", Background: "#c8d8ae", Design: "orbit", Label: "OUT OF THIS WORLD"},
	}
	for i := range samples {
		_, err := model.Query[models.Product]().WhereEq("name", samples[i].Name).First(ctx)
		if err == nil {
			continue
		}
		if !db.IsNotFound(err) {
			return err
		}
		if err := model.Create(ctx, &samples[i]); err != nil {
			return err
		}
	}
	return nil
}

func database(ctx context.Context) error {
	// _, err := factories.User.CreateMany(ctx, 10)

	_, err := factories.User.Create(ctx, func(user *models.User) {
		user.Name = "Test User"
		user.Email = "test@example.com"
	})

	return err
}
