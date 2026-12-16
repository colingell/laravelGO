package appearance

import (
	"errors"
	"fmt"

	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/storage"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type SettingsForm struct {
	BrandName       string `json:"brand_name"`
	Announcement    string `json:"announcement"`
	HeroKicker      string `json:"hero_kicker"`
	HeroHeading     string `json:"hero_heading"`
	HeroEmphasis    string `json:"hero_emphasis"`
	HeroDescription string `json:"hero_description"`
	HeroButton      string `json:"hero_button"`
	ShopHeading     string `json:"shop_heading"`
	ShopEmphasis    string `json:"shop_emphasis"`
	ShopIntro       string `json:"shop_intro"`
	AboutHeading    string `json:"about_heading"`
	AboutEmphasis   string `json:"about_emphasis"`
	AboutBody       string `json:"about_body"`
	FooterText      string `json:"footer_text"`
	PrimaryColor    string `json:"primary_color"`
	AccentColor     string `json:"accent_color"`
	BackgroundColor string `json:"background_color"`
}

func (f *SettingsForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.BrandName, rule.Required, rule.Max(60)),
		rule.Field(&f.Announcement, rule.Required, rule.Max(200)),
		rule.Field(&f.HeroKicker, rule.Required, rule.Max(100)),
		rule.Field(&f.HeroHeading, rule.Required, rule.Max(100)),
		rule.Field(&f.HeroEmphasis, rule.Required, rule.Max(100)),
		rule.Field(&f.HeroDescription, rule.Required, rule.Max(500)),
		rule.Field(&f.HeroButton, rule.Required, rule.Max(60)),
		rule.Field(&f.ShopHeading, rule.Required, rule.Max(100)),
		rule.Field(&f.ShopEmphasis, rule.Required, rule.Max(100)),
		rule.Field(&f.ShopIntro, rule.Required, rule.Max(300)),
		rule.Field(&f.AboutHeading, rule.Required, rule.Max(100)),
		rule.Field(&f.AboutEmphasis, rule.Required, rule.Max(100)),
		rule.Field(&f.AboutBody, rule.Required, rule.Max(1000)),
		rule.Field(&f.FooterText, rule.Required, rule.Max(300)),
		rule.Field(&f.PrimaryColor, rule.Required, rule.Regex(`^#[0-9a-fA-F]{6}$`)),
		rule.Field(&f.AccentColor, rule.Required, rule.Regex(`^#[0-9a-fA-F]{6}$`)),
		rule.Field(&f.BackgroundColor, rule.Required, rule.Regex(`^#[0-9a-fA-F]{6}$`)),
	)
}

type LogoForm struct {
	Logo *web.Upload `json:"logo"`
}

func (f *LogoForm) Rules() validation.Rules {
	return validation.For(f, rule.Field(&f.Logo, rule.Required, rule.Image, rule.Mimes("png", "jpg", "jpeg", "webp"), rule.Max(2048)))
}

func Show(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	return inertia.Render("Admin/Appearance")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	form, err := r.Validate[SettingsForm]()
	if err != nil {
		return web.Fail(err)
	}
	settings, err := model.Find[models.SiteSetting](r, 1)
	if err != nil {
		return web.Fail(err)
	}
	err = model.Update(r, &settings, db.Values{
		"brand_name": form.BrandName, "announcement": form.Announcement,
		"hero_kicker": form.HeroKicker, "hero_heading": form.HeroHeading, "hero_emphasis": form.HeroEmphasis,
		"hero_description": form.HeroDescription, "hero_button": form.HeroButton,
		"shop_heading": form.ShopHeading, "shop_emphasis": form.ShopEmphasis, "shop_intro": form.ShopIntro,
		"about_heading": form.AboutHeading, "about_emphasis": form.AboutEmphasis, "about_body": form.AboutBody,
		"footer_text": form.FooterText, "primary_color": form.PrimaryColor, "accent_color": form.AccentColor, "background_color": form.BackgroundColor,
	})
	if err != nil {
		return web.Fail(err)
	}
	return web.Redirect("/admin/appearance")
}

func StoreLogo(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	form, err := r.Validate[LogoForm]()
	if err != nil {
		return web.Fail(err)
	}
	settings, err := model.Find[models.SiteSetting](r, 1)
	if err != nil {
		return web.Fail(err)
	}
	disk := storage.Use("public")
	path, err := form.Logo.Store(r, disk, "branding")
	if err != nil {
		return web.Fail(err)
	}
	oldPath := settings.LogoPath
	if err := model.Update(r, &settings, db.Values{"logo_path": path}); err != nil {
		if deleteErr := disk.Delete(r, path); deleteErr != nil {
			return web.Fail(errors.Join(err, fmt.Errorf("clean up uploaded logo: %w", deleteErr)))
		}
		return web.Fail(err)
	}
	if oldPath != nil {
		if err := disk.Delete(r, *oldPath); err != nil {
			return web.Fail(fmt.Errorf("logo was updated but the previous file could not be removed: %w", err))
		}
	}
	return web.Redirect("/admin/appearance")
}

func DestroyLogo(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageStore()); err != nil {
		return web.Fail(err)
	}
	settings, err := model.Find[models.SiteSetting](r, 1)
	if err != nil {
		return web.Fail(err)
	}
	oldPath := settings.LogoPath
	if err := model.Update(r, &settings, db.Values{"logo_path": nil}); err != nil {
		return web.Fail(err)
	}
	if oldPath != nil {
		if err := storage.Use("public").Delete(r, *oldPath); err != nil {
			return web.Fail(fmt.Errorf("logo was removed but the file could not be deleted: %w", err))
		}
	}
	return web.Redirect("/admin/appearance")
}
