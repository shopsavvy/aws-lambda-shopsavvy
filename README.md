# AWS Lambda + ShopSavvy

An AWS Lambda function template with SAM for product search, price comparison, and scheduled price monitoring using the [ShopSavvy Data API](https://shopsavvy.com/data).

## Setup

1. Install dependencies:

```bash
npm install
```

2. Set your API key in the SAM template or as an environment variable:

```bash
# For local testing
export SHOPSAVVY_API_KEY=ss_live_your_key_here
# Get a key at shopsavvy.com/data
```

3. Build and deploy:

```bash
sam build
sam deploy --guided
```

## Functions

### ProductAPI

HTTP API Gateway endpoints for product search and price lookup.

- `GET /search?q=airpods` - Search for products
- `GET /price/{id}` - Get current offers for a product
- `GET /deals` - Browse current shopping deals

### PriceMonitor

Scheduled function that runs on a cron schedule to check prices for monitored products. Configure the product identifiers in the `MONITOR_PRODUCTS` environment variable (comma-separated).

Default schedule: every 6 hours.

## Local Development

```bash
sam build
sam local start-api
```

Then visit `http://localhost:3000/search?q=iphone`.

## Configuration

Edit `template.yaml` to customize:
- API Gateway routes
- Lambda memory/timeout
- Cron schedule for price monitoring
- Environment variables

## License

MIT
