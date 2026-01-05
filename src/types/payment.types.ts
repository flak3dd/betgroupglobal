/**
 * Enhanced TypeScript types for payment system
 * Provides comprehensive type safety across the payment flow
 */

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'JPY';
export type PaymentStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled' | 'refunded';
export type SubscriptionType = 'monthly' | 'yearly' | 'trial';
export type PaymentMethod = 'checkout' | 'brick';

// Base interfaces
export interface BasePaymentData {
  readonly id: string;
  readonly amount: number;
  readonly currency: CurrencyCode;
  readonly status: PaymentStatus;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface User {
  readonly id: string;
  readonly email?: string;
  readonly name?: string;
  readonly metadata?: Record<string, any>;
}

export interface Product {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly amount: number;
  readonly currency: CurrencyCode;
  readonly type: 'fixed' | 'subscription';
  readonly metadata?: Record<string, any>;
}

export interface SubscriptionProduct extends Product {
  readonly type: 'subscription';
  readonly periodLength: number;
  readonly periodType: 'day' | 'week' | 'month' | 'year';
  readonly trialDays?: number;
}

// Payment Request Types
export interface PaymentRequest {
  readonly product: Product;
  readonly user: User;
  readonly paymentMethod: PaymentMethod;
  readonly metadata?: Record<string, any>;
}

export interface CheckoutPaymentRequest extends PaymentRequest {
  readonly paymentMethod: 'checkout';
  readonly successUrl?: string;
  readonly failureUrl?: string;
  readonly cancelUrl?: string;
}

export interface BrickPaymentRequest extends PaymentRequest {
  readonly paymentMethod: 'brick';
  readonly token: string;
  readonly fingerprint: string;
  readonly secure3d?: boolean;
}

// Payment Response Types
export interface PaymentResponse {
  readonly success: boolean;
  readonly paymentId?: string;
  readonly error?: string;
  readonly metadata?: Record<string, any>;
}

export interface CheckoutPaymentResponse extends PaymentResponse {
  readonly paymentUrl?: string;
  readonly iframeUrl?: string;
}

export interface BrickPaymentResponse extends PaymentResponse {
  readonly charge?: BrickCharge;
  readonly requiresAction?: boolean;
  readonly actionUrl?: string;
}

// Brick-specific types
export interface BrickCharge {
  readonly id: string;
  readonly amount: number;
  readonly currency: CurrencyCode;
  readonly status: 'succeeded' | 'failed' | 'pending' | 'requires_action';
  readonly captured: boolean;
  readonly refunded: boolean;
  readonly card: BrickCard;
  readonly risk: 'low' | 'medium' | 'high';
  readonly created: number;
}

export interface BrickCard {
  readonly token: string;
  readonly displayName: string;
  readonly last4: string;
  readonly brand: 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown';
  readonly expMonth: number;
  readonly expYear: number;
  readonly fingerprint: string;
}

// Paymentwall-specific types
export interface PaymentwallWidget {
  readonly url: string;
  readonly parameters: PaymentwallParameters;
}

export interface PaymentwallParameters {
  readonly key: string;
  readonly uid: string;
  readonly widget: string;
  readonly ps: string;
  readonly amount: number;
  readonly currency: CurrencyCode;
  readonly ag_name: string;
  readonly ag_external_id: string;
  readonly ag_type: 'fixed' | 'subscription';
  readonly sign_version: number;
  readonly sign: string;
  readonly success_url?: string;
  readonly failure_url?: string;
  readonly pingback_url?: string;
  readonly email?: string;
}

export interface PaymentwallPingback {
  readonly uid: string;
  readonly goodsid: string;
  readonly slength: string;
  readonly speriod: string;
  readonly type: string;
  readonly ref: string;
  readonly sign: string;
  readonly reason?: string;
  readonly is_test?: boolean;
}

// API Response Types
export interface ApiResponse<T = any> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: string;
  readonly code?: string;
  readonly timestamp: string;
}

export interface PaymentApiResponse<T = any> extends ApiResponse<T> {
  readonly paymentId?: string;
  readonly reference?: string;
}

// Error Types
export interface PaymentError extends Error {
  readonly code: string;
  readonly type: 'validation' | 'network' | 'api' | 'payment' | 'configuration';
  readonly details?: Record<string, any>;
  readonly retryable: boolean;
}

export class PaymentValidationError extends Error implements PaymentError {
  readonly code = 'PAYMENT_VALIDATION_ERROR';
  readonly type = 'validation' as const;
  readonly retryable = false;
  readonly details?: Record<string, any>;

  constructor(message: string, details?: Record<string, any>) {
    super(message);
    this.name = 'PaymentValidationError';
    this.details = details;
  }
}

export class PaymentNetworkError extends Error implements PaymentError {
  readonly code = 'PAYMENT_NETWORK_ERROR';
  readonly type = 'network' as const;
  readonly retryable = true;
  readonly details?: Record<string, any>;

  constructor(message: string, details?: Record<string, any>) {
    super(message);
    this.name = 'PaymentNetworkError';
    this.details = details;
  }
}

export class PaymentConfigurationError extends Error implements PaymentError {
  readonly code = 'PAYMENT_CONFIGURATION_ERROR';
  readonly type = 'configuration' as const;
  readonly retryable = false;
  readonly details?: Record<string, any>;

  constructor(message: string, details?: Record<string, any>) {
    super(message);
    this.name = 'PaymentConfigurationError';
    this.details = details;
  }
}

// Utility Types
export type PaymentEventHandler<T = any> = (data: T) => void | Promise<void>;

export interface PaymentEventMap {
  'payment:started': PaymentRequest;
  'payment:processing': { paymentId: string };
  'payment:completed': { paymentId: string; amount: number; currency: CurrencyCode };
  'payment:failed': { paymentId: string; error: string };
  'payment:cancelled': { paymentId: string; reason: string };
}

// Component Props Types
export interface BasePaymentComponentProps {
  readonly amount: number;
  readonly currency: CurrencyCode;
  readonly productName: string;
  readonly productDescription?: string;
  readonly userId?: string;
  readonly onSuccess?: PaymentEventHandler<any>;
  readonly onError?: PaymentEventHandler<string>;
  readonly disabled?: boolean;
  readonly loading?: boolean;
}

export interface PaymentModalProps extends BasePaymentComponentProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly subscriptionType?: SubscriptionType;
  readonly defaultPaymentMethod?: PaymentMethod;
}

export interface BrickCardFormProps extends BasePaymentComponentProps {
  readonly className?: string;
  readonly showTitle?: boolean;
  readonly autoFocus?: boolean;
}

// Configuration Types
export interface PaymentConfiguration {
  readonly paymentwall: {
    readonly projectKey: string;
    readonly secretKey: string;
    readonly mode: 'test' | 'production';
  };
  readonly brick: {
    readonly publicKey: string;
    readonly secretKey: string;
    readonly enabled: boolean;
    readonly apiUrl: string;
    readonly scriptUrl: string;
  };
  readonly app: {
    readonly url: string;
    readonly environment: 'development' | 'production' | 'test';
  };
}

// Type Guards
export function isSubscriptionProduct(product: Product): product is SubscriptionProduct {
  return product.type === 'subscription';
}

export function isBrickPaymentRequest(request: PaymentRequest): request is BrickPaymentRequest {
  return request.paymentMethod === 'brick';
}

export function isCheckoutPaymentRequest(request: PaymentRequest): request is CheckoutPaymentRequest {
  return request.paymentMethod === 'checkout';
}

export function isPaymentError(error: any): error is PaymentError {
  return error && 
    typeof error.code === 'string' && 
    typeof error.type === 'string' && 
    typeof error.retryable === 'boolean';
}

// Validation helpers
export function validateAmount(amount: number): asserts amount is number {
  if (typeof amount !== 'number' || amount <= 0 || !isFinite(amount)) {
    throw new PaymentValidationError('Amount must be a positive finite number');
  }
}

export function validateCurrency(currency: string): asserts currency is CurrencyCode {
  const validCurrencies: CurrencyCode[] = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY'];
  if (!validCurrencies.includes(currency as CurrencyCode)) {
    throw new PaymentValidationError(`Invalid currency: ${currency}. Supported currencies: ${validCurrencies.join(', ')}`);
  }
}

export function validateEmail(email: string): asserts email is string {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new PaymentValidationError('Invalid email address format');
  }
}

// Utility functions for type safety
export function createPaymentRequest(
  product: Product,
  user: User,
  paymentMethod: PaymentMethod,
  additionalData?: Record<string, any>
): PaymentRequest {
  validateAmount(product.amount);
  validateCurrency(product.currency);
  
  if (user.email) {
    validateEmail(user.email);
  }

  return {
    product,
    user,
    paymentMethod,
    metadata: additionalData,
  };
}

export function createProduct(
  id: string,
  name: string,
  amount: number,
  currency: CurrencyCode,
  type: 'fixed' | 'subscription' = 'fixed'
): Product {
  validateAmount(amount);
  validateCurrency(currency);

  if (!name || name.trim().length === 0) {
    throw new PaymentValidationError('Product name is required');
  }

  return {
    id,
    name: name.trim(),
    amount,
    currency,
    type,
  };
}

export default {
  PaymentValidationError,
  PaymentNetworkError,
  PaymentConfigurationError,
  isSubscriptionProduct,
  isBrickPaymentRequest,
  isCheckoutPaymentRequest,
  isPaymentError,
  validateAmount,
  validateCurrency,
  validateEmail,
  createPaymentRequest,
  createProduct,
};