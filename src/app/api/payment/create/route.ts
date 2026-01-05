import { NextRequest, NextResponse } from 'next/server';
import { paymentwallService } from '@/lib/paymentwall';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      amount,
      currency = 'USD',
      productName,
      userId,
      productId,
      email,
      subscriptionType
    } = body;

    // Validate required fields
    if (!amount || !productName || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields: amount, productName, userId' },
        { status: 400 }
      );
    }

    // Generate unique IDs
    const userIdStr = userId || uuidv4();
    const externalId = productId || uuidv4();

    // Create product object following official Paymentwall structure
    const product = {
      ag_external_id: externalId,
      amount: parseFloat(amount),
      currency,
      ag_name: productName,
      ag_type: subscriptionType ? 'subscription' as const : 'fixed' as const,
      ...(subscriptionType && {
        ag_period_length: subscriptionType === 'monthly' ? 1 : 12,
        ag_period_type: subscriptionType === 'monthly' ? 'month' : 'year',
        ag_recurring: 1
      })
    };

    // User parameters
    const userParams = {
      uid: userIdStr,
      email,
      ps: 'all', // Show all payment methods
      widget: 'pw'
    };

    // Generate payment URL using official widget structure
    const paymentUrl = paymentwallService.generateWidgetUrl(product, userParams);
    
    // For iframe integration, use the same URL
    const iframeUrl = paymentUrl;

    return NextResponse.json({
      success: true,
      paymentUrl,
      iframeUrl,
      isSubscription: !!subscriptionType,
      subscriptionType: subscriptionType || null,
      paymentId: externalId,
      product: {
        id: product.ag_external_id,
        name: product.ag_name,
        amount: product.amount,
        currency: product.currency,
        type: product.ag_type
      }
    });
  } catch (error) {
    console.error('Error creating payment:', error);
    return NextResponse.json(
      { error: 'Failed to create payment session' },
      { status: 500 }
    );
  }
}