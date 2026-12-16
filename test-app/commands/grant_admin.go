package commands

import (
	"context"
	"strings"

	laravel "go.laravel.com"
	"go.laravel.com/console"
	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/models"
)

type GrantAdmin struct{}

func (*GrantAdmin) Name() string        { return "admin:grant" }
func (*GrantAdmin) Description() string { return "Grant store administration to an existing account" }
func (*GrantAdmin) Arguments() []laravel.Argument {
	return []laravel.Argument{{Name: "EMAIL", Description: "Email of an existing account", Required: true}}
}
func (*GrantAdmin) Run(ctx context.Context, c *console.Console) error {
	user, err := model.Query[models.User]().WhereEq("email", strings.ToLower(c.Args[0])).First(ctx)
	if err != nil {
		return err
	}
	if err := model.Update(ctx, &user, db.Values{"is_admin": true}); err != nil {
		return err
	}
	c.Successf("Administrator access granted to %s.", user.Email)
	return nil
}
