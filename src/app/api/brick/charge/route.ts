import { NextRequest, NextResponse } from 'next/server';
import { brickService } from '@/lib/brick';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      token,
      fingerprint,
      amount,
      currency = 'USD',
      email,
      description,
      uid,
      secure3d = false
    } = body;

    // Validate required fields
    if (!token || !fingerprint || !amount || !email || !description) {
      return NextResponse.json(
        { error: 'Missing required fields: token, fingerprint, amount, email, description' },
        { status: 400 }
      );
    }

    // Check if Brick service is available
    if (!brickService.isAvailable()) {
      return NextResponse.json(
        { error: 'Brick Direct API is not configured. Please use Checkout API instead.' },
        { status: 503 }
      );
    }

    // Create charge using Brick Direct API
    const result = await brickService.createCharge({
      token,
      fingerprint,
      amount: parseFloat(amount),
      currency,
      email,
      description,
      uid,
      secure3d
    });

    if (result.success && result.charge) {
      return NextResponse.json({
        success: true,
        charge: result.charge,
        payment_method: 'brick_direct'
      });
    } else {
      return NextResponse.json(
        { 
          success: false,
          error: result.error || 'Charge processing failed'
        },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error processing Brick charge:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}