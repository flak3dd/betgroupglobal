import { NextRequest, NextResponse } from 'next/server';
import { paymentwallService } from '@/lib/paymentwall';

export async function POST(request: NextRequest) {
  try {
    // Parse the pingback data from Paymentwall
    const formData = await request.formData();
    const pingbackData = {
      uid: formData.get('uid') as string,
      goodsid: formData.get('goodsid') as string,
      slength: formData.get('slength') as string,
      speriod: formData.get('speriod') as string,
      type: formData.get('type') as string,
      ref: formData.get('ref') as string,
      sign: formData.get('sign') as string,
      reason: formData.get('reason') as string || undefined,
      is_test: formData.get('is_test') as string || undefined,
    };

    // Log the pingback for debugging (remove in production)
    console.log('Received pingback:', pingbackData);

    // Process the payment
    const result = await paymentwallService.processPayment(pingbackData);

    if (result.success) {
      // Send delivery confirmation to Paymentwall for successful payments
      try {
        await paymentwallService.confirmDelivery({
          payment_id: pingbackData.ref,
          merchant_reference_id: pingbackData.goodsid,
          type: 'digital',
          status: 'delivered',
          estimated_delivery_datetime: new Date().toISOString(),
          refundable: true,
          details: `Digital product '${pingbackData.goodsid}' delivered to user ${pingbackData.uid}`,
          shipping_address: {
            email: 'user@betgroupglobal.com' // You might want to get this from your user database
          }
        });
        console.log('Delivery confirmation sent successfully');
      } catch (error) {
        console.warn('Failed to send delivery confirmation:', error);
        // Don't fail the pingback if delivery confirmation fails
      }

      // Return OK to Paymentwall to confirm we processed the pingback
      return new NextResponse('OK', { status: 200 });
    } else {
      console.error('Payment processing failed:', result.message);
      return new NextResponse('ERROR', { status: 400 });
    }
  } catch (error) {
    console.error('Error handling pingback:', error);
    return new NextResponse('ERROR', { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    // Handle GET pingbacks (some payment methods use GET)
    const { searchParams } = new URL(request.url);
    
    const pingbackData = {
      uid: searchParams.get('uid') as string,
      goodsid: searchParams.get('goodsid') as string,
      slength: searchParams.get('slength') as string,
      speriod: searchParams.get('speriod') as string,
      type: searchParams.get('type') as string,
      ref: searchParams.get('ref') as string,
      sign: searchParams.get('sign') as string,
      reason: searchParams.get('reason') || undefined,
      is_test: searchParams.get('is_test') || undefined,
    };

    // Log the pingback for debugging (remove in production)
    console.log('Received GET pingback:', pingbackData);

    // Process the payment
    const result = await paymentwallService.processPayment(pingbackData);

    if (result.success) {
      return new NextResponse('OK', { status: 200 });
    } else {
      console.error('Payment processing failed:', result.message);
      return new NextResponse('ERROR', { status: 400 });
    }
  } catch (error) {
    console.error('Error handling GET pingback:', error);
    return new NextResponse('ERROR', { status: 500 });
  }
}