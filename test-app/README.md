<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

## Wonky Planet demo store

Wonky Planet is a T-shirt storefront demo with customer accounts, simulated orders, and an admin dashboard. The bag is stored in the browser; products and demo orders are stored in SQLite. No payment is taken and no orders are fulfilled.

Configure `.env` from `.env.example` with `DATABASE_URL=sqlite:storage/database.sqlite` and an application key, then run:

```sh
npm install
go run . migrate
go run . db:seed products
npm run build
go run . serve
```

For a new `.env` without an application key, run `go run . key:generate` before starting the app. Register an account through the site, then grant that account admin access from the command line:

```sh
go run . admin:grant you@example.com
```

The admin area at `/admin` manages products, demo-order statuses, and order-value summaries. The customer dashboard at `/dashboard` shows account details and the latest 100 demo orders. Product artwork uses four built-in illustrations; product image uploads, inventory, shipping, password resets, real payments, and real fulfillment are not implemented. Do not use this demo to accept real orders.

The public journal at `/blog` supports text search, category, subcategory, and tag filters, and pagination. Administrators can create, edit, publish, and delete articles at `/admin/blog`; drafts are private and article bodies are plain text with preserved line breaks.

At `/admin/appearance`, administrators can change the main homepage copy, brand name, and three theme colors, and upload or remove a sitewide logo. Logo uploads must be PNG, JPEG, or WebP images no larger than 2 MiB; the brand name is displayed as text when no logo is uploaded. Changes apply immediately. The layout and decorative artwork are built in rather than editable through a page builder.

The SQLite database is created at `storage/database.sqlite`. Run `go run . migrate` after updating an existing installation, before serving the app, to create the content tables and initial settings. Run `go run . db:seed products` only when you want the sample products; re-running it skips products with matching names.

## About Laravel

Laravel for Go is a full-stack web framework built for ambitious applications. We believe building software should be a productive, rewarding experience from day one. Laravel gives you everything you need out of the box by handling the foundational pieces of modern web development, such as:

- [Simple, fast routing engine](https://laravel.com/go/docs/routing).
- Expressive [request validation](https://laravel.com/go/docs/validation).
- Multiple back-ends for [session](https://laravel.com/go/docs/session) and [cache](https://laravel.com/go/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/go/docs/models).
- Database agnostic [schema migrations](https://laravel.com/go/docs/migrations).
- [Robust background job processing](https://laravel.com/go/docs/queues).
- [Concurrent task management](https://laravel.com/go/docs/tasks).
- [Durable, fault-tolerant workflows](https://laravel.com/go/docs/workflows).
- [Real-time event broadcasting](https://laravel.com/go/docs/broadcasting).
- Modern full-stack frontend integration with [Inertia](https://laravel.com/go/docs/inertia).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel for Go has extensive and thorough [documentation](https://laravel.com/go/docs), making it a breeze to get started with the framework. If you're new to Laravel for Go, start with the [installation guide](https://laravel.com/go/docs/installation).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

Laravel for Go is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
