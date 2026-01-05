# Paymentwall Brick Direct API Integration

This document provides comprehensive information about the Paymentwall Brick Direct API integration in the Bet Group Global website.

## Overview

The Brick Direct API is Paymentwall's solution for direct credit card processing, offering a secure and seamless payment experience without redirecting users to external payment pages. This integration provides:

- **Direct card processing** - Users enter card details directly on your site
- **PCI compliance** - Secure tokenization handles sensitive data
- **Real-time processing** - Instant payment confirmation
- **Customizable UI** - Branded payment experience

## Architecture

### Components

1. **BrickCardForm** (`src/app/components/BrickCardForm.tsx`)
   - React component for credit card input
   - Handles Brick.js library integration
   - Manages tokenization and charging workflow

2. **BrickService** (`src/lib/brick.ts`)
   - Server-side API wrapper for Brick operations
   - Handles API authentication and signature generation
   - Provides methods for charging, subscriptions, and refunds

3. **API Routes**
   - `/api/brick/config` - Provides Brick configuration
   - `/api/brick/charge` - Processes direct card charges

### Payment Flow

```
User enters card details → Brick.js tokenizes card → 
Backend charges token → Payment confirmation
```

## Environment Configuration

Add the following variables to your `.env.local` file:

```bash
# Brick API Configuration
PAYMENTWALL_BRICK_PUBLIC_KEY=t_your_public_key
PAYMENTWALL_BRICK_PRIVATE_KEY=your_private_key
PAYMENTWALL_BRICK_SECRET_KEY=your_secret_key
PAYMENTWALL_BRICK_ENABLED=true

# Brick API URLs
PAYMENTWALL_BRICK_API_URL=https://api.paymentwall.com/api
PAYMENTWALL_BRICK_JS_URL=https://api.paymentwall.com/brick/build/brick-default.1.5.0.min.js
```

### Test Credentials

For testing, use these credentials:
- **Public Key**: `t_c8557e07-bb65-42ca-9b15-eca45b677e3c`
- **Private Key**: `t_sk_8b5c5c9b-5a38-4e9c-8a47-d7f5b5e5b8f5`
- **Secret Key**: `t_ws_your_secret`

## Implementation Details

### 1. Brick Configuration API

The `/api/brick/config` endpoint provides:

```typescript
{
  brick_available: boolean,
  public_key: string,
  script_url: string
}
```

### 2. Card Tokenization

The BrickCardForm component:
1. Loads Brick.js script dynamically
2. Initializes Brick instance with public key
3. Handles card field rendering and validation
4. Manages tokenization process

### 3. Payment Processing

After tokenization, the component:
1. Sends token to `/api/brick/charge`
2. Backend processes charge using private key
3. Returns payment result to frontend

### 4. Signature Generation

All API requests require HMAC-SHA256 signatures:

```typescript
const generateSignature = (params: Record<string, any>, secretKey: string): string => {
  const sortedParams = Object.keys(params)
    .sort()
    .reduce((result, key) => {
      result[key] = params[key];
      return result;
    }, {} as Record<string, any>);

  const queryString = new URLSearchParams(sortedParams).toString();
  return crypto.createHmac('sha256', secretKey).update(queryString).digest('hex');
};
```

## Usage Examples

### Basic Payment

```typescript
import BrickCardForm from '@/components/BrickCardForm';

function PaymentPage() {
  const handleSuccess = (chargeData: any) => {
    console.log('Payment successful:', chargeData);
    // Redirect to success page
  };

  const handleError = (error: string) => {
    console.error('Payment error:', error);
    // Show error message
  };

  return (
    <BrickCardForm
      amount={29.99}
      currency="USD"
      productName="Premium Subscription"
      onSuccess={handleSuccess}
      onError={handleError}
    />
  );
}
```

### Integration with PaymentModal

The BrickCardForm is integrated into the existing PaymentModal:

```typescript
// User can choose between Checkout (widget) and Brick (direct card)
const [paymentMethod, setPaymentMethod] = useState<'checkout' | 'brick'>('checkout');
```

## Security Considerations

### 1. PCI Compliance
- Card details are tokenized by Brick.js before leaving the browser
- No sensitive card data is transmitted to your servers
- Tokens are single-use and expire quickly

### 2. HTTPS Required
- All Brick API calls must be made over HTTPS
- Development testing requires valid SSL certificates

### 3. Signature Verification
- All API requests must include valid HMAC signatures
- Protects against request tampering

### 4. Environment Variables
- Never expose private/secret keys in frontend code
- Use environment variables for all sensitive data

## Testing

### Test Credit Cards

Use these test cards for development:

| Card Number | CVV | Expiry | Expected Result |
|-------------|-----|---------|----------------|
| 4000000000000002 | 123 | 12/25 | Success |
| 4000000000000010 | 123 | 12/25 | Decline |
| 4000000000000028 | 123 | 12/25 | Timeout |

### Test Scenarios

1. **Successful Payment**
   ```typescript
   // Use card 4000000000000002
   // Should return success response with charge ID
   ```

2. **Declined Payment**
   ```typescript
   // Use card 4000000000000010
   // Should return decline error
   ```

3. **Invalid Card Details**
   ```typescript
   // Use invalid expiry date or CVV
   // Should show validation errors
   ```

### Debugging

Enable debug mode by adding to environment:

```bash
PAYMENTWALL_DEBUG=true
```

This will log all API requests and responses (excluding sensitive data).

## Error Handling

### Common Error Codes

| Code | Description | Action |
|------|-------------|--------|
| 3001 | Invalid card number | Show card validation error |
| 3002 | Expired card | Ask for valid card |
| 3003 | Invalid CVV | Show CVV error |
| 3004 | Insufficient funds | Suggest different payment method |
| 3005 | Card declined | Try different card |

### Error Response Format

```typescript
{
  success: false,
  error: "Card declined",
  code: 3005,
  details: {
    field: "card",
    message: "Your card was declined"
  }
}
```

## Advanced Features

### 1. 3D Secure Support

For enhanced security, Brick supports 3D Secure:

```typescript
const chargeParams = {
  // ... other params
  secure: 1, // Enable 3D Secure
  browser_ip: userIP,
  browser_domain: window.location.hostname
};
```

### 2. Recurring Payments

Create subscription charges:

```typescript
const subscriptionParams = {
  // ... charge params
  recurring: 1,
  period: 'month',
  period_duration: 1
};
```

### 3. Refunds and Voids

Process refunds programmatically:

```typescript
await brickService.refund(chargeId, amount, 'Customer request');
```

## Production Deployment

### 1. Update Environment Variables

Replace test credentials with production keys:

```bash
PAYMENTWALL_BRICK_PUBLIC_KEY=your_live_public_key
PAYMENTWALL_BRICK_PRIVATE_KEY=your_live_private_key
PAYMENTWALL_BRICK_SECRET_KEY=your_live_secret_key
```

### 2. SSL Certificate

Ensure your domain has a valid SSL certificate.

### 3. Webhook Configuration

Set up webhooks for payment notifications:

```bash
PAYMENTWALL_BRICK_WEBHOOK_URL=https://yourdomain.com/api/brick/webhook
```

### 4. Monitoring

Monitor payment success rates and errors:
- Set up alerts for high decline rates
- Track payment conversion metrics
- Monitor API response times

## Support and Documentation

### Official Resources

- [Paymentwall Brick Documentation](https://docs.paymentwall.com/integration/direct-api)
- [API Reference](https://docs.paymentwall.com/reference/brick-direct-api)
- [Testing Guide](https://docs.paymentwall.com/guides/testing-brick)

### Getting Help

1. Check the error logs in your application
2. Review the official documentation
3. Contact Paymentwall support with:
   - Your project key
   - Error details and timestamps
   - Steps to reproduce the issue

## Troubleshooting

### Common Issues

1. **Brick.js fails to load**
   - Check CORS settings
   - Verify script URL in config
   - Ensure HTTPS is enabled

2. **Tokenization errors**
   - Validate card input formats
   - Check public key configuration
   - Verify Brick initialization

3. **Charge failures**
   - Check private key configuration
   - Verify signature generation
   - Review API response errors

4. **Webhook issues**
   - Verify webhook URL accessibility
   - Check signature verification
   - Review webhook endpoint logs

### Debug Checklist

- [ ] Environment variables are correctly set
- [ ] HTTPS is enabled
- [ ] Brick.js script loads successfully
- [ ] Card validation works properly
- [ ] API signatures are generated correctly
- [ ] Error handling is implemented
- [ ] Success callbacks work as expected

## Performance Optimization

### 1. Script Loading

Load Brick.js only when needed:

```typescript
const loadBrickScript = useCallback(async () => {
  if (window.Brick) return;
  
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = scriptUrl;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}, [scriptUrl]);
```

### 2. Error Boundaries

Wrap Brick components in error boundaries:

```typescript
<ErrorBoundary fallback={<PaymentError />}>
  <BrickCardForm {...props} />
</ErrorBoundary>
```

### 3. Loading States

Provide clear loading feedback:

```typescript
{loading && (
  <div className="flex items-center space-x-2">
    <Loader2 className="animate-spin" />
    <span>Processing payment...</span>
  </div>
)}
```

This documentation covers all aspects of the Brick Direct API integration. Refer to the official Paymentwall documentation for the most up-to-date information and additional features.