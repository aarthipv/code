# ON7 storefront: Shopify + Vercel

This project remains a Vite + React storefront. Shopify is the commerce backend; Vercel hosts the React app.

## Vercel environment variables

Set these for Production, Preview, and Development in Vercel → Project → Settings → Environment Variables:

- `VITE_SHOPIFY_STORE_DOMAIN` — the shop's `.myshopify.com` domain only, with no protocol or path.
- `VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN` — the **public** Storefront API access token from the Shopify Headless sales channel.

The public token is designed for browser-side Storefront API requests. Do not put a private Storefront API token in a `VITE_` variable or commit credentials to Git.

After changing variables, redeploy the project so Vite picks them up at build time.

## Shopify product setup

Products must be **Active** and published to the **Headless** sales channel to appear in this storefront. Each product should have variants with option names `Size` and `Color` (or `Colour`) where those options apply.

The storefront reads the title, description, product type, tags, price, images, variants, variant availability, and variant prices directly from Shopify.

For ON7-specific merchandising, use these optional product tags (case-insensitive):

- `men` or `women` — collection assignment. If neither is present, the mapper infers from the title and otherwise defaults to women's.
- `category:Leggings` — optional category override. Otherwise the Shopify Product type or product title is used to infer the category.
- `activity:yoga`, `activity:running`, `activity:training`, `activity:lounge`, `activity:travel` — activity filters. If none are present, the product defaults to Training.
- `feel:compressive`, `feel:relaxed`, `feel:breathable`, `feel:lightweight` — feel filter. If none is present, the product defaults to Breathable.
- `bestseller` — marks the product as a Bestseller. Without it, the product is labelled New Arrivals in this current storefront mapping.

Example tags for the Form High-Rise Legging:

`women`, `category:Leggings`, `activity:yoga`, `activity:training`, `feel:compressive`, `bestseller`

Set the store's currency to INR and enter actual retail prices in Shopify. The storefront formats prices using the currency returned by Shopify.

## What is connected

- Product catalogue and product image gallery: Shopify Storefront API.
- Product options: Shopify product variants and availability.
- Add to bag: Shopify Cart API.
- Quantity changes and removal: Shopify Cart API.
- Checkout: redirects to the `checkoutUrl` returned by Shopify.
- Cart ID: saved in the browser's local storage so the bag can be restored on return.

The account panel, reviews, fabric descriptions, size guide, editorial hero photography, and activity/category photography remain presentation content in the React app. They are not currently connected to Shopify customer accounts, review apps, product metafields, or Shopify files.

## API version

The Storefront API client currently targets Shopify API version `2026-10`.
