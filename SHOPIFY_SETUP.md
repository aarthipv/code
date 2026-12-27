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

- **Collection (Men / Women).** The storefront reads Shopify's **Target gender** category metafield first (`shopify.target-gender`: Female, Male or Unisex). Set it in the admin under the product's **Category → Category metafields** (the product needs an apparel category such as *Apparel & Accessories > Clothing > Activewear*). If it isn't set, the tags `women` / `men` / `unisex` (or `gender:women` / `gender:men`) are used, then the words "women" / "men" in the title or product type. Unisex products appear in both collections. A product with none of these is **not** placed in Women: it appears only in Shop All, and the browser console warns about it during development.
- `category:Leggings` — optional category override. Otherwise the Shopify Product type or product title is used to infer the category.
- `activity:yoga`, `activity:running`, `activity:training`, `activity:lounge`, `activity:travel` — activity filters. If none are present, the product defaults to Training.
- `feel:compressive`, `feel:relaxed`, `feel:breathable`, `feel:lightweight` — feel filter. If none is present, the product defaults to Breathable.
- `bestseller` — marks the product as a Bestseller. Without it, the product is labelled New Arrivals in this current storefront mapping.

Example tags for the Form High-Rise Legging:

`women`, `category:Leggings`, `activity:yoga`, `activity:training`, `feel:compressive`, `bestseller`

Set the store's currency to INR and enter actual retail prices in Shopify. The storefront formats prices using the currency returned by Shopify.

## Colours and images

- Swatch colours come from Shopify's **Color** category metafield (`shopify.color-pattern`) when its entries have a colour set. Otherwise the storefront maps the variant's colour name (Navy, Burgundy, Grey, White, Stone, Ivory, Heather Grey and about 100 others) to a swatch. An unrecognised name shows a neutral swatch with its first letter.
- Assign an image to each variant (Products → variant → image). The product card and product page show the selected colour's variant images first, followed by product images that aren't assigned to another colour.
- Colours and sizes that are out of stock are marked and can't be added to the bag.

The category metafields are read in a separate request. If the Storefront token can't read them (it needs the `unauthenticated_read_metaobjects` scope, and the metafields must be visible to the Storefront API), the catalogue still loads and falls back to tags and colour names.

Products are loaded 100 per page until the whole catalogue is fetched.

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
