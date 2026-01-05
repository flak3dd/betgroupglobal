import { NextResponse } from 'next/server';
import { brickService } from '@/lib/brick';

export async function GET() {
  try {
    const publicKey = brickService.getPublicKey();
    const isAvailable = brickService.isAvailable();

    return NextResponse.json({
      brick_available: isAvailable,
      public_key: publicKey,
      script_url: 'https://api.paymentwall.com/brick/1.6/build/brick.1.6.0.min.js'
    });
  } catch (error) {
    console.error('Error getting Brick configuration:', error);
    return NextResponse.json(
      { error: 'Failed to get Brick configuration' },
      { status: 500 }
    );
  }
}