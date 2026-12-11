/**
 * ON7 Shopify Storefront API client.
 * Uses the public Storefront API token in the browser. Never put a private token here.
 */

const API_VERSION = '2026-10'

const STORE_DOMAIN = (import.meta.env.VITE_SHOPIFY_STORE_DOMAIN || '')
  .trim()
  .replace(/^https?:\/\//, '')
  .replace(/\/$/, '')
const STOREFRONT_TOKEN = (import.meta.env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN || '').trim()

export const shopifyConfigured = Boolean(STORE_DOMAIN && STOREFRONT_TOKEN)

export type ShopifySelectedOption = { name: string; value: string }

export type ShopifyVariant = {
  id: string
  title: string
  availableForSale: boolean
  selectedOptions: ShopifySelectedOption[]
  price: { amount: string; currencyCode: string }
  image: { url: string; altText: string | null } | null
}

export type ShopifyProduct = {
  id: string
  handle: string
  title: string
  description: string
  productType: string
  tags: string[]
  availableForSale: boolean
  featuredImage: { url: string; altText: string | null } | null
  images: { edges: { node: { url: string; altText: string | null } }[] }
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } }
  options: { name: string; values: string[] }[]
  variants: { edges: { node: ShopifyVariant }[] }
}

export type ShopifyCartLine = {
  id: string
  quantity: number
  merchandise: {
    id: string
    title: string
    selectedOptions: ShopifySelectedOption[]
    price: { amount: string; currencyCode: string }
    image: { url: string; altText: string | null } | null
    product: { title: string; handle: string }
  }
}

export type ShopifyCart = {
  id: string
  checkoutUrl: string
  totalQuantity: number
  cost: { subtotalAmount: { amount: string; currencyCode: string } }
  lines: { edges: { node: ShopifyCartLine }[] }
}

type GraphqlResponse<T> = { data?: T; errors?: { message: string }[] }

const CART_FIELDS = `
  id
  checkoutUrl
  totalQuantity
  cost { subtotalAmount { amount currencyCode } }
  lines(first: 100) {
    edges {
      node {
        id
        quantity
        merchandise {
          ... on ProductVariant {
            id
            title
            selectedOptions { name value }
            price { amount currencyCode }
            image { url altText }
            product { title handle }
          }
        }
      }
    }
  }
`

async function storefrontRequest<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  if (!shopifyConfigured) {
    throw new Error('Shopify is not configured. Add the VITE_SHOPIFY_STORE_DOMAIN and VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN environment variables.')
  }

  const response = await fetch(`https://${STORE_DOMAIN}/api/${API_VERSION}/graphql.json`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  })

  const payload = (await response.json()) as GraphqlResponse<T>
  if (!response.ok) {
    throw new Error(`Shopify request failed (${response.status}). Check the store domain and Storefront API permissions.`)
  }
  if (payload.errors?.length) {
    throw new Error(payload.errors.map(error => error.message).join('; '))
  }
  if (!payload.data) throw new Error('Shopify returned an empty response.')
  return payload.data
}

export async function fetchShopifyProducts(): Promise<ShopifyProduct[]> {
  const query = `
    query ON7Products {
      products(first: 100) {
        edges {
          node {
            id
            handle
            title
            description
            productType
            tags
            availableForSale
            featuredImage { url altText }
            images(first: 10) { edges { node { url altText } } }
            priceRange { minVariantPrice { amount currencyCode } }
            options { name values }
            variants(first: 100) {
              edges {
                node {
                  id
                  title
                  availableForSale
                  selectedOptions { name value }
                  price { amount currencyCode }
                  image { url altText }
                }
              }
            }
          }
        }
      }
    }
  `
  const data = await storefrontRequest<{ products: { edges: { node: ShopifyProduct }[] } }>(query)
  return data.products.edges.map(edge => edge.node)
}

export async function fetchShopifyCart(cartId: string): Promise<ShopifyCart | null> {
  const query = `query ON7Cart($cartId: ID!) { cart(id: $cartId) { ${CART_FIELDS} } }`
  const data = await storefrontRequest<{ cart: ShopifyCart | null }>(query, { cartId })
  return data.cart
}

export async function createShopifyCart(variantId: string, quantity = 1): Promise<ShopifyCart> {
  const mutation = `
    mutation ON7CreateCart($input: CartInput!) {
      cartCreate(input: $input) {
        cart { ${CART_FIELDS} }
        userErrors { field message }
      }
    }
  `
  const data = await storefrontRequest<{
    cartCreate: { cart: ShopifyCart | null; userErrors: { field: string[] | null; message: string }[] }
  }>(mutation, { input: { lines: [{ merchandiseId: variantId, quantity }] } })
  const result = data.cartCreate
  if (result.userErrors.length) throw new Error(result.userErrors.map(error => error.message).join('; '))
  if (!result.cart) throw new Error('Shopify did not return a shopping cart.')
  return result.cart
}

export async function addShopifyCartLine(cartId: string, variantId: string, quantity = 1): Promise<ShopifyCart> {
  const mutation = `
    mutation ON7AddCartLines($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart { ${CART_FIELDS} }
        userErrors { field message }
      }
    }
  `
  const data = await storefrontRequest<{
    cartLinesAdd: { cart: ShopifyCart | null; userErrors: { field: string[] | null; message: string }[] }
  }>(mutation, { cartId, lines: [{ merchandiseId: variantId, quantity }] })
  const result = data.cartLinesAdd
  if (result.userErrors.length) throw new Error(result.userErrors.map(error => error.message).join('; '))
  if (!result.cart) throw new Error('Shopify did not return the updated shopping cart.')
  return result.cart
}

export async function updateShopifyCartLine(cartId: string, lineId: string, quantity: number): Promise<ShopifyCart> {
  const mutation = `
    mutation ON7UpdateCartLines($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) {
        cart { ${CART_FIELDS} }
        userErrors { field message }
      }
    }
  `
  const data = await storefrontRequest<{
    cartLinesUpdate: { cart: ShopifyCart | null; userErrors: { field: string[] | null; message: string }[] }
  }>(mutation, { cartId, lines: [{ id: lineId, quantity }] })
  const result = data.cartLinesUpdate
  if (result.userErrors.length) throw new Error(result.userErrors.map(error => error.message).join('; '))
  if (!result.cart) throw new Error('Shopify did not return the updated shopping cart.')
  return result.cart
}

export async function removeShopifyCartLine(cartId: string, lineId: string): Promise<ShopifyCart> {
  const mutation = `
    mutation ON7RemoveCartLines($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart { ${CART_FIELDS} }
        userErrors { field message }
      }
    }
  `
  const data = await storefrontRequest<{
    cartLinesRemove: { cart: ShopifyCart | null; userErrors: { field: string[] | null; message: string }[] }
  }>(mutation, { cartId, lineIds: [lineId] })
  const result = data.cartLinesRemove
  if (result.userErrors.length) throw new Error(result.userErrors.map(error => error.message).join('; '))
  if (!result.cart) throw new Error('Shopify did not return the updated shopping cart.')
  return result.cart
}
