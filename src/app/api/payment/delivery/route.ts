import { NextRequest, NextResponse } from 'next/server';
import { paymentwallService } from '@/lib/paymentwall';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      payment_id,
      merchant_reference_id,
      type = 'digital',
      status = 'delivered',
      user_email,
      details
    } = body;

    // Validate required fields
    if (!payment_id || !merchant_reference_id) {
      return NextResponse.json(
        { error: 'Missing required fields: payment_id, merchant_reference_id' },
        { status: 400 }
      );
    }

    // Prepare delivery data
    const deliveryData = {
      payment_id,
      merchant_reference_id,
      type: type as 'digital' | 'physical',
      status: status as 'delivered' | 'shipped' | 'processing' | 'cancelled',
      estimated_delivery_datetime: new Date().toISOString(),
      refundable: true,
      details: details || `${type} product delivered successfully`,
      shipping_address: user_email ? { email: user_email } : undefined
    };

    // Send delivery confirmation to Paymentwall
    const result = await paymentwallService.confirmDelivery(deliveryData);

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: result.message
      });
    } else {
      return NextResponse.json(
        { 
          success: false, 
          error: result.message,
          details: result.error
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error confirming delivery:', error);
    return NextResponse.json(
      { error: 'Failed to confirm delivery' },
      { status: 500 }
    );
  }
}