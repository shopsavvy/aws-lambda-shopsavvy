import { ShopSavvyDataAPI } from '@shopsavvy/sdk'
import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2, ScheduledEvent } from 'aws-lambda'

function getClient(): ShopSavvyDataAPI {
  return new ShopSavvyDataAPI({ apiKey: process.env.SHOPSAVVY_API_KEY! })
}

function jsonResponse(body: unknown, statusCode = 200): APIGatewayProxyResultV2 {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body, null, 2),
  }
}

export async function apiHandler(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> {
  const path = event.rawPath
  const params = event.queryStringParameters || {}

  try {
    const client = getClient()

    if (path === '/search') {
      const query = params.q
      if (!query) return jsonResponse({ success: false, error: 'Missing required query parameter: q' }, 400)

      const limit = params.limit ? parseInt(params.limit) : 10
      const offset = params.offset ? parseInt(params.offset) : 0
      const results = await client.searchProducts(query, { limit, offset })
      return jsonResponse(results)
    }

    if (path.startsWith('/price/')) {
      const id = event.pathParameters?.id
      if (!id) return jsonResponse({ success: false, error: 'Missing product identifier' }, 400)

      const offers = await client.getCurrentOffers(id)
      return jsonResponse(offers)
    }

    if (path === '/deals') {
      const sort = params.sort as 'hot' | 'new' | 'top-hour' | 'top-day' | 'top-week' | undefined
      const limit = params.limit ? parseInt(params.limit) : undefined
      const offset = params.offset ? parseInt(params.offset) : undefined
      const deals = await client.getDeals({ sort, limit, offset })
      return jsonResponse(deals)
    }

    return jsonResponse({
      name: 'ShopSavvy Lambda API',
      endpoints: [
        'GET /search?q=<query>',
        'GET /price/<identifier>',
        'GET /deals',
      ],
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    return jsonResponse({ success: false, error: message }, 500)
  }
}

export async function monitorHandler(event: ScheduledEvent): Promise<void> {
  const productsEnv = process.env.MONITOR_PRODUCTS || ''
  const products = productsEnv.split(',').map(p => p.trim()).filter(Boolean)

  if (products.length === 0) {
    console.log('No products configured for monitoring. Set MONITOR_PRODUCTS environment variable.')
    return
  }

  const client = getClient()

  for (const productId of products) {
    try {
      const offers = await client.getCurrentOffers(productId)
      const productData = offers.data?.[0]

      if (productData) {
        const lowestPrice = productData.offers
          ?.filter(o => o.price != null)
          .sort((a, b) => (a.price || 0) - (b.price || 0))[0]

        console.log(JSON.stringify({
          product: productData.title,
          identifier: productId,
          lowestPrice: lowestPrice?.price,
          retailer: lowestPrice?.retailer,
          offerCount: productData.offers?.length || 0,
          timestamp: new Date().toISOString(),
        }))
      }
    } catch (error) {
      console.error(`Failed to check ${productId}:`, error instanceof Error ? error.message : error)
    }
  }
}
