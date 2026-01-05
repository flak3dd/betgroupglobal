import { NextRequest, NextResponse } from 'next/server';
import { paymentwallService } from '@/lib/paymentwall';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ reference: string }> }
) {
  try {
    const { reference } = await params;

    if (!reference) {
      return NextResponse.json(
        { error: 'Payment reference is required' },
        { status: 400 }
      );
    }

    // Get payment status from Paymentwall
    const paymentData = await paymentwallService.getPaymentStatus(reference);

    return NextResponse.json({
      success: true,
      payment: paymentData
    });
  } catch (error) {
    console.error('Error getting payment status:', error);
    return NextResponse.json(
      { error: 'Failed to get payment status' },
      { status: 500 }
    );
  }
}