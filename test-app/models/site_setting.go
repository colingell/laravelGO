package models

type SiteSetting struct {
	ID              int64   `json:"id"`
	BrandName       string  `json:"brand_name"`
	LogoPath        *string `json:"logo_path"`
	Announcement    string  `json:"announcement"`
	HeroKicker      string  `json:"hero_kicker"`
	HeroHeading     string  `json:"hero_heading"`
	HeroEmphasis    string  `json:"hero_emphasis"`
	HeroDescription string  `json:"hero_description"`
	HeroButton      string  `json:"hero_button"`
	ShopHeading     string  `json:"shop_heading"`
	ShopEmphasis    string  `json:"shop_emphasis"`
	ShopIntro       string  `json:"shop_intro"`
	AboutHeading    string  `json:"about_heading"`
	AboutEmphasis   string  `json:"about_emphasis"`
	AboutBody       string  `json:"about_body"`
	FooterText      string  `json:"footer_text"`
	PrimaryColor    string  `json:"primary_color"`
	AccentColor     string  `json:"accent_color"`
	BackgroundColor string  `json:"background_color"`
}
