import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { configService } from './config';

export interface PaymentParameters {
  uid: string;
  widget: string;
  ps?: string;
  amount: number;
  currency: string;
  ag_name: string;
  ag_external_id: string;
  ag_type?: 'fixed' | 'subscription';
  sign_version: number;
  success_url?: string;
  failure_url?: string;
  pingback_url?: string;
  email?: string;
  'history[registration_date]'?: string;
}

export interface PaymentwallProduct {
  ag_external_id: string;
  amount: number;
  currency: string;
  ag_name: string;
  ag_type: 'fixed' | 'subscription';
  ag_period_length?: number;
  ag_period_type?: string;
  ag_recurring?: number;
}

export interface PingbackData {
  uid: string;
  goodsid: string;
  slength: string;
  speriod: string;
  type: string;
  ref: string;
  sign: string;
  reason?: string;
  is_test?: string;
}

export class PaymentwallService {
  private readonly projectKey: string;
  private readonly secretKey: string;
  private readonly baseUrl: string = 'https://api.paymentwall.com/api';
  private readonly isConfigured: boolean;

  constructor() {
    const config = configService.getConfig();
    this.projectKey = config.paymentwall.projectKey;
    this.secretKey = config.paymentwall.secretKey;
    this.isConfigured = configService.isPaymentwallConfigured();
    
    if (!this.isConfigured) {
      console.warn('Paymentwall is not properly configured. Some features may not be available.');
    }
  }

  /**
   * Check if service is properly configured
   */
  public isAvailable(): boolean {
    return this.isConfigured;
  }

  /**
   * Generate signature for Paymentwall API calls with input validation
   */
  private generateSignature(params: Record<string, any>, version: number = 3): string {
    if (!this.isConfigured) {
      throw new Error('Paymentwall service is not configured');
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
    
    if (version === 2) {
      // Version 2 signature (deprecated, use only for legacy support)
      let signatureString = '';
      sortedKeys.forEach(key => {
        signatureString += key + '=' + cleanParams[key];
      });
      signatureString += this.secretKey;
      return crypto.createHash('md5').update(signatureString).digest('hex');
    } else {
      // Version 3 signature (recommended)
      let signatureString = '';
      sortedKeys.forEach(key => {
        signatureString += key + '=' + cleanParams[key];
      });
      signatureString += this.secretKey;
      return crypto.createHash('sha256').update(signatureString).digest('hex');
    }
  }

  /**
   * Generate widget URL for payment (Official Paymentwall Widget API)
   */
  generateWidgetUrl(product: PaymentwallProduct, userParams: {
    uid: string;
    email?: string;
    ps?: string;
    widget?: string;
    success_url?: string;
    failure_url?: string;
  }): string {
    if (!this.isConfigured) {
      throw new Error('Paymentwall service is not configured');
    }

    // Validate required parameters
    if (!product?.ag_external_id || !product?.amount || !product?.currency || !product?.ag_name) {
      throw new Error('Invalid product data: missing required fields');
    }

    if (!userParams?.uid) {
      throw new Error('Invalid user data: uid is required');
    }

    // Validate amount
    if (typeof product.amount !== 'number' || product.amount <= 0) {
      throw new Error('Invalid amount: must be a positive number');
    }

    // Validate currency (basic check)
    if (!/^[A-Z]{3}$/.test(product.currency)) {
      throw new Error('Invalid currency: must be a 3-letter ISO code');
    }
    const defaultParams = {
      key: this.projectKey,
      uid: userParams.uid,
      widget: userParams.widget || 'pw',
      ps: userParams.ps || 'all',
      sign_version: 3,
      
      // Product parameters (matching official API)
      ag_external_id: product.ag_external_id,
      amount: product.amount,
      currency: product.currency,
      ag_name: product.ag_name,
      ag_type: product.ag_type,
      
      // Optional product parameters for subscriptions
      ...(product.ag_period_length && { ag_period_length: product.ag_period_length }),
      ...(product.ag_period_type && { ag_period_type: product.ag_period_type }),
      ...(product.ag_recurring && { ag_recurring: product.ag_recurring }),
      
      // URLs
      success_url: userParams.success_url || `${process.env.NEXT_PUBLIC_APP_URL}/payment/success`,
      failure_url: userParams.failure_url || `${process.env.NEXT_PUBLIC_APP_URL}/payment/failure`,
      pingback_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/payment/pingback`,
      
      // User information
      ...(userParams.email && { email: userParams.email }),
      'history[registration_date]': new Date().toISOString().split('T')[0]
    };

    // Generate signature
    const signature = this.generateSignature(defaultParams, defaultParams.sign_version);
    
    // Add signature to parameters
    const finalParams = {
      ...defaultParams,
      sign: signature
    };

    // Build query string
    const queryString = Object.keys(finalParams)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(String(finalParams[key as keyof typeof finalParams]))}`)
      .join('&');

    return `https://secure.paymentwall.com/checkout/?${queryString}`;
  }

  /**
   * Legacy method for backward compatibility
   */
  generateWidgetUrlLegacy(params: Partial<PaymentParameters>): string {
    const product: PaymentwallProduct = {
      ag_external_id: params.ag_external_id || uuidv4(),
      amount: params.amount || 10.00,
      currency: params.currency || 'USD',
      ag_name: params.ag_name || 'Bet Group Global Package',
      ag_type: params.ag_type || 'fixed'
    };
    
    return this.generateWidgetUrl(product, {
      uid: params.uid || uuidv4(),
      email: params.email,
      ps: params.ps,
      widget: params.widget,
      success_url: params.success_url,
      failure_url: params.failure_url
    });
  }

  /**
   * Generate payment widget iframe URL (Legacy compatibility)
   */
  generateWidgetIframeUrl(params: Partial<PaymentParameters>): string {
    return this.generateWidgetUrlLegacy({
      ...params,
      widget: 'pw'
    });
  }

  /**
   * Verify pingback signature
   */
  verifyPingback(pingbackData: PingbackData): boolean {
    const { sign, ...paramsWithoutSign } = pingbackData;
    
    // Generate expected signature
    const expectedSignature = this.generateSignature(paramsWithoutSign, 3);
    
    return sign === expectedSignature;
  }

  /**
   * Process successful payment
   */
  async processPayment(pingbackData: PingbackData): Promise<{ success: boolean; message: string }> {
    try {
      // Verify the pingback signature
      if (!this.verifyPingback(pingbackData)) {
        return { success: false, message: 'Invalid signature' };
      }

      // Check if payment is successful
      if (pingbackData.type !== '0' && pingbackData.type !== '1') {
        return { success: false, message: 'Payment not successful' };
      }

      // Here you would typically:
      // 1. Update your database with the payment information
      // 2. Grant access to the user
      // 3. Send confirmation emails
      // 4. Log the transaction

      console.log('Payment processed successfully:', {
        userId: pingbackData.uid,
        productId: pingbackData.goodsid,
        reference: pingbackData.ref,
        isTest: pingbackData.is_test === '1'
      });

      return { success: true, message: 'Payment processed successfully' };
    } catch (error) {
      console.error('Error processing payment:', error);
      return { success: false, message: 'Error processing payment' };
    }
  }

  /**
   * Get payment status
   */
  async getPaymentStatus(reference: string): Promise<any> {
    try {
      const params = {
        key: this.projectKey,
        ref: reference
      };

      const signature = this.generateSignature(params, 3);
      const finalParams = { ...params, sign: signature };

      const queryString = Object.keys(finalParams)
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(String(finalParams[key as keyof typeof finalParams]))}`)
        .join('&');

      const response = await fetch(`${this.baseUrl}/rest/payment/?${queryString}`);
      const data = await response.json();

      return data;
    } catch (error) {
      console.error('Error getting payment status:', error);
      throw error;
    }
  }

  /**
   * Create subscription
   */
  generateSubscriptionUrl(params: {
    uid: string;
    amount: number;
    currency: string;
    ag_name: string;
    ag_period_length: number;
    ag_period_type: string;
    ag_recurring: number;
    ag_trial?: number;
  }): string {
    const product: PaymentwallProduct = {
      ag_external_id: uuidv4(),
      amount: params.amount,
      currency: params.currency,
      ag_name: params.ag_name,
      ag_type: 'subscription',
      ag_period_length: params.ag_period_length,
      ag_period_type: params.ag_period_type,
      ag_recurring: params.ag_recurring
    };
    
    const userParams = {
      uid: params.uid,
      widget: 'pw',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success`,
      failure_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/failure`
    };

    return this.generateWidgetUrl(product, userParams);
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionId: string): Promise<{ success: boolean; message: string }> {
    try {
      const params = {
        key: this.projectKey,
        id: subscriptionId
      };

      const signature = this.generateSignature(params, 3);
      const finalParams = { ...params, sign: signature };

      const response = await fetch(`${this.baseUrl}/developers/api/subscription/cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams(finalParams).toString()
      });

      const data = await response.json();
      
      return {
        success: data.success || false,
        message: data.error || 'Subscription cancelled successfully'
      };
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      return { success: false, message: 'Error cancelling subscription' };
    }
  }

  /**
   * Delivery Confirmation API - Official Paymentwall Implementation
   * Notifies Paymentwall about successful delivery of purchased items
   */
  async confirmDelivery(deliveryData: {
    payment_id: string;
    merchant_reference_id: string;
    type: 'digital' | 'physical';
    status: 'delivered' | 'shipped' | 'processing' | 'cancelled';
    estimated_delivery_datetime?: string;
    estimated_update_datetime?: string;
    refundable?: boolean;
    details?: string;
    shipping_address?: {
      email?: string;
      name?: string;
      address1?: string;
      address2?: string;
      city?: string;
      state?: string;
      zip?: string;
      country?: string;
    };
    reason?: string;
    attachments?: string[];
  }): Promise<{ success: boolean; message?: string; error?: any }> {
    try {
      const payload: any = {
        payment_id: deliveryData.payment_id,
        merchant_reference_id: deliveryData.merchant_reference_id,
        type: deliveryData.type,
        status: deliveryData.status,
        refundable: deliveryData.refundable ?? true,
        reason: deliveryData.reason || 'none'
      };

      // Add optional fields
      if (deliveryData.estimated_delivery_datetime) {
        payload.estimated_delivery_datetime = deliveryData.estimated_delivery_datetime;
      }
      if (deliveryData.estimated_update_datetime) {
        payload.estimated_update_datetime = deliveryData.estimated_update_datetime;
      }
      if (deliveryData.details) {
        payload.details = deliveryData.details;
      }

      // Add shipping address
      if (deliveryData.shipping_address) {
        Object.keys(deliveryData.shipping_address).forEach(key => {
          const value = deliveryData.shipping_address![key as keyof typeof deliveryData.shipping_address];
          if (value) {
            payload[`shipping_address[${key}]`] = value;
          }
        });
      }

      // Add attachments
      if (deliveryData.attachments && deliveryData.attachments.length > 0) {
        deliveryData.attachments.forEach((attachment, index) => {
          payload[`attachments[${index}]`] = attachment;
        });
      }

      const response = await fetch(`${this.baseUrl}/developers/api/delivery`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-ApiKey': this.secretKey
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (data.success) {
        return {
          success: true,
          message: 'Delivery confirmation sent successfully'
        };
      } else {
        return {
          success: false,
          message: 'Failed to confirm delivery',
          error: data.error || data.notices
        };
      }
    } catch (error) {
      console.error('Error confirming delivery:', error);
      return {
        success: false,
        message: 'Error confirming delivery',
        error: error
      };
    }
  }
}

// Singleton instance
export const paymentwallService = new PaymentwallService();