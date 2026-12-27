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

type PageInfo = { hasNextPage: boolean; endCursor: string | null }

/** Fetches every published product, 100 per page, following the Storefront API cursor. */
export async function fetchShopifyProducts(): Promise<ShopifyProduct[]> {
  const query = `
    query ON7Products($after: String) {
      products(first: 100, after: $after) {
        pageInfo { hasNextPage endCursor }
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
            images(first: 20) { edges { node { url altText } } }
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
  const products: ShopifyProduct[] = []
  let after: string | null = null
  do {
    const data: { products: { pageInfo: PageInfo; edges: { node: ShopifyProduct }[] } } = await storefrontRequest(query, { after })
    products.push(...data.products.edges.map(edge => edge.node))
    after = data.products.pageInfo.hasNextPage ? data.products.pageInfo.endCursor : null
  } while (after)
  return products
}

/**
 * Shopify's standard category metafields (Products → Category → Category metafields in the admin).
 * Both are list.metaobject_reference fields whose entries carry a `label`; colour entries also carry `color` (hex values).
 */
export const TARGET_GENDER = { namespace: 'shopify', key: 'target-gender' } as const
export const COLOR_PATTERN = { namespace: 'shopify', key: 'color-pattern' } as const

export type ShopifyProductAttributes = {
  /** Target gender labels, e.g. ["Female"], ["Male"], ["Unisex"]. Empty when the metafield is not set. */
  targetGenders: string[]
  /** Colour labels mapped to a swatch colour, from the Color category metafield. */
  colorSwatches: Record<string, string>
}

type MetaobjectNode = { handle?: string; label?: { value: string | null } | null; color?: { value: string | null } | null }
type AttributeMetafield = { namespace: string; key: string; references: { nodes: MetaobjectNode[] } | null } | null

const firstHex = (value: string | null | undefined) => {
  if (!value) return undefined
  // A list.color field comes back as a JSON array string; a single colour as a plain hex string.
  try {
    const parsed: unknown = JSON.parse(value)
    if (Array.isArray(parsed) && typeof parsed[0] === 'string') return parsed[0]
  } catch { /* plain value */ }
  return /^#[0-9a-f]{3,8}$/i.test(value) ? value : undefined
}

/**
 * Reads the Target gender and Color category metafields for every product, keyed by product ID.
 * This is a separate request so that a store whose Storefront token lacks metaobject access, or whose
 * category metafields are not exposed to the Storefront API, still loads its catalogue from tags.
 */
export async function fetchShopifyProductAttributes(): Promise<Map<string, ShopifyProductAttributes>> {
  const query = `
    query ON7ProductAttributes($after: String) {
      products(first: 100, after: $after) {
        pageInfo { hasNextPage endCursor }
        nodes {
          id
          metafields(identifiers: [
            { namespace: "${TARGET_GENDER.namespace}", key: "${TARGET_GENDER.key}" },
            { namespace: "${COLOR_PATTERN.namespace}", key: "${COLOR_PATTERN.key}" }
          ]) {
            namespace
            key
            references(first: 20) {
              nodes {
                ... on Metaobject {
                  handle
                  label: field(key: "label") { value }
                  color: field(key: "color") { value }
                }
              }
            }
          }
        }
      }
    }
  `
  const result = new Map<string, ShopifyProductAttributes>()
  let after: string | null = null
  do {
    const data: { products: { pageInfo: PageInfo; nodes: { id: string; metafields: AttributeMetafield[] }[] } } = await storefrontRequest(query, { after })
    for (const product of data.products.nodes) {
      const attributes: ShopifyProductAttributes = { targetGenders: [], colorSwatches: {} }
      for (const metafield of product.metafields) {
        const entries = metafield?.references?.nodes || []
        if (metafield?.key === TARGET_GENDER.key) {
          attributes.targetGenders = entries.map(entry => entry.label?.value || entry.handle || '').filter(Boolean)
        } else if (metafield?.key === COLOR_PATTERN.key) {
          for (const entry of entries) {
            const label = entry.label?.value
            const hex = firstHex(entry.color?.value)
            if (label && hex) attributes.colorSwatches[label] = hex
          }
        }
      }
      result.set(product.id, attributes)
    }
    after = data.products.pageInfo.hasNextPage ? data.products.pageInfo.endCursor : null
  } while (after)
  return result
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
