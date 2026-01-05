import crypto from 'crypto';
import { configService } from './config';

export interface BrickTokenData {
  token: string;
  fingerprint: string;
  email?: string;
}

export interface BrickChargeRequest {
  token: string;
  fingerprint: string;
  amount: number;
  currency: string;
  email: string;
  description: string;
  uid?: string;
  secure3d?: boolean;
}

export interface BrickSubscriptionRequest extends BrickChargeRequest {
  plan: string;
  period: number;
  period_duration: string;
  trial_period?: number;
}

export interface BrickChargeResponse {
  type: string;
  object: string;
  charge: {
    id: string;
    object: string;
    created: number;
    refunded: boolean;
    captured: boolean;
    amount: number;
    currency: string;
    description: string;
    email: string;
    failure_reason?: string;
    secure: boolean;
    risk: string;
    card: {
      token: string;
      display_name: string;
      bin: string;
      last4: string;
      type: string;
      exp_month: number;
      exp_year: number;
      fingerprint: string;
      risk_score: number;
    };
  };
}

export class BrickService {
  private readonly publicKey: string;
  private readonly secretKey: string;
  private readonly baseUrl: string;
  private readonly isConfigured: boolean;

  constructor() {
    const config = configService.getConfig();
    this.publicKey = config.brick.publicKey;
    this.secretKey = config.brick.secretKey;
    this.baseUrl = config.brick.apiUrl;
    this.isConfigured = configService.isBrickConfigured();
    
    if (!this.isConfigured) {
      console.warn('Brick API is not properly configured. Direct card payments will not be available.');
    }
  }

  /**
   * Generate signature for Brick API calls with validation
   */
  private generateSignature(params: Record<string, any>): string {
    if (!this.isConfigured) {
      throw new Error('Brick service is not configured');
    }

    if (!params || typeof params !== 'object') {
      throw new Error('Invalid parameters for signature generation');
    }

    // Remove null/undefined values and convert to strings
    const cleanParams: Record<string, string> = {};
    Object.keys(params).forEach(key => {
      const value = params[key];
      if (value !== null && value !== undefined) {
        cleanParams[key] = String(value);
      }
    });

    // Sort parameters by key
    const sortedKeys = Object.keys(cleanParams).sort();
    
    let signatureString = '';
    sortedKeys.forEach(key => {
      signatureString += key + '=' + cleanParams[key];
    });
    signatureString += this.secretKey;
    
    return crypto.createHash('sha256').update(signatureString).digest('hex');
  }

  /**
   * Check if Brick is available
   */
  isAvailable(): boolean {
    return this.isConfigured;
  }

  /**
   * Get Brick public key for client-side integration
   */
  getPublicKey(): string | null {
    return this.publicKey || null;
  }

  /**
   * Create a one-time charge using Brick Direct API
   */
  async createCharge(chargeData: BrickChargeRequest): Promise<{
    success: boolean;
    charge?: BrickChargeResponse;
    error?: string;
  }> {
    try {
      if (!this.isAvailable()) {
        return {
          success: false,
          error: 'Brick API credentials not configured'
        };
      }

      // Validate input data
      if (!chargeData.token || !chargeData.fingerprint) {
        return {
          success: false,
          error: 'Missing required fields: token and fingerprint'
        };
      }

      if (typeof chargeData.amount !== 'number' || chargeData.amount <= 0) {
        return {
          success: false,
          error: 'Invalid amount: must be a positive number'
        };
      }

      if (!chargeData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(chargeData.email)) {
        return {
          success: false,
          error: 'Valid email address is required'
        };
      }

      if (!/^[A-Z]{3}$/.test(chargeData.currency)) {
        return {
          success: false,
          error: 'Invalid currency: must be a 3-letter ISO code'
        };
      }

      const params = {
        key: this.publicKey,
        token: chargeData.token,
        fingerprint: chargeData.fingerprint,
        amount: chargeData.amount.toString(),
        currency: chargeData.currency,
        email: chargeData.email,
        description: chargeData.description,
        ...(chargeData.uid && { uid: chargeData.uid }),
        ...(chargeData.secure3d && { secure3d: '1' })
      };

      // Generate signature
      const signature = this.generateSignature(params);
      const finalParams = { ...params, sign: signature };

      const response = await fetch(`${this.baseUrl}/brick/charge`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams(finalParams).toString()
      });

      const data = await response.json();

      if (data.type === 'Error') {
        return {
          success: false,
          error: data.error || 'Charge failed'
        };
      }

      return {
        success: true,
        charge: data as BrickChargeResponse
      };
    } catch (error) {
      console.error('Error creating Brick charge:', error);
      return {
        success: false,
        error: 'Failed to process charge'
      };
    }
  }

  /**
   * Create a subscription using Brick Direct API
   */
  async createSubscription(subscriptionData: BrickSubscriptionRequest): Promise<{
    success: boolean;
    subscription?: any;
    error?: string;
  }> {
    try {
      if (!this.isAvailable()) {
        return {
          success: false,
          error: 'Brick API credentials not configured'
        };
      }

      const params = {
        key: this.publicKey,
        token: subscriptionData.token,
        fingerprint: subscriptionData.fingerprint,
        amount: subscriptionData.amount.toString(),
        currency: subscriptionData.currency,
        email: subscriptionData.email,
        description: subscriptionData.description,
        plan: subscriptionData.plan,
        period: subscriptionData.period.toString(),
        period_duration: subscriptionData.period_duration.toString(),
        ...(subscriptionData.trial_period && { trial_period: subscriptionData.trial_period.toString() }),
        ...(subscriptionData.uid && { uid: subscriptionData.uid })
      };

      // Generate signature
      const signature = this.generateSignature(params);
      const finalParams = { ...params, sign: signature };

      const response = await fetch(`${this.baseUrl}/brick/subscription`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams(finalParams).toString()
      });

      const data = await response.json();

      if (data.type === 'Error') {
        return {
          success: false,
          error: data.error || 'Subscription creation failed'
        };
      }

      return {
        success: true,
        subscription: data
      };
    } catch (error) {
      console.error('Error creating Brick subscription:', error);
      return {
        success: false,
        error: 'Failed to create subscription'
      };
    }
  }

  /**
   * Refund a charge
   */
  async refundCharge(chargeId: string, amount?: number): Promise<{
    success: boolean;
    refund?: any;
    error?: string;
  }> {
    try {
      if (!this.isAvailable()) {
        return {
          success: false,
          error: 'Brick API credentials not configured'
        };
      }

      const params = {
        key: this.publicKey,
        charge: chargeId,
        ...(amount && { amount: amount.toString() })
      };

      // Generate signature
      const signature = this.generateSignature(params);
      const finalParams = { ...params, sign: signature };

      const response = await fetch(`${this.baseUrl}/brick/charge/${chargeId}/refund`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams(finalParams).toString()
      });

      const data = await response.json();

      if (data.type === 'Error') {
        return {
          success: false,
          error: data.error || 'Refund failed'
        };
      }

      return {
        success: true,
        refund: data
      };
    } catch (error) {
      console.error('Error refunding Brick charge:', error);
      return {
        success: false,
        error: 'Failed to process refund'
      };
    }
  }

  /**
   * Cancel a subscription
   */
  async cancelSubscription(subscriptionId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    try {
      if (!this.isAvailable()) {
        return {
          success: false,
          message: 'Brick API credentials not configured'
        };
      }

      const params = {
        key: this.publicKey,
        subscription: subscriptionId
      };

      // Generate signature
      const signature = this.generateSignature(params);
      const finalParams = { ...params, sign: signature };

      const response = await fetch(`${this.baseUrl}/brick/subscription/${subscriptionId}/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams(finalParams).toString()
      });

      const data = await response.json();

      if (data.type === 'Error') {
        return {
          success: false,
          message: data.error || 'Subscription cancellation failed'
        };
      }

      return {
        success: true,
        message: 'Subscription cancelled successfully'
      };
    } catch (error) {
      console.error('Error cancelling Brick subscription:', error);
      return {
        success: false,
        message: 'Failed to cancel subscription'
      };
    }
  }
}

// Singleton instance
export const brickService = new BrickService();