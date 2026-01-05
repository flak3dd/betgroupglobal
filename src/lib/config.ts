/**
 * Enhanced Configuration Management with Validation
 * Addresses security and validation issues in the original codebase
 */

interface EnvironmentConfig {
  // Paymentwall Configuration
  paymentwall: {
    projectKey: string;
    secretKey: string;
    mode: 'test' | 'production';
  };
  
  // Brick Direct API Configuration
  brick: {
    publicKey: string;
    secretKey: string;
    enabled: boolean;
    apiUrl: string;
    scriptUrl: string;
  };
  
  // Application Configuration
  app: {
    url: string;
    env: 'development' | 'production' | 'test';
  };
}

class ConfigService {
  private static instance: ConfigService;
  private config: EnvironmentConfig;
  private isValidated = false;

  private constructor() {
    this.config = this.loadConfiguration();
    this.validateConfiguration();
    this.isValidated = true;
  }

  public static getInstance(): ConfigService {
    if (!ConfigService.instance) {
      ConfigService.instance = new ConfigService();
    }
    return ConfigService.instance;
  }

  private loadConfiguration(): EnvironmentConfig {
    return {
      paymentwall: {
        projectKey: process.env.PAYMENTWALL_PROJECT_KEY || '',
        secretKey: process.env.PAYMENTWALL_SECRET_KEY || '',
        mode: (process.env.NEXT_PUBLIC_PAYMENTWALL_MODE as 'test' | 'production') || 'test',
      },
      brick: {
        publicKey: process.env.BRICK_PUBLIC_KEY || process.env.PAYMENTWALL_BRICK_PUBLIC_KEY || '',
        secretKey: process.env.BRICK_SECRET_KEY || process.env.PAYMENTWALL_BRICK_SECRET_KEY || '',
        enabled: process.env.PAYMENTWALL_BRICK_ENABLED === 'true',
        apiUrl: process.env.PAYMENTWALL_BRICK_API_URL || 'https://api.paymentwall.com/api',
        scriptUrl: process.env.PAYMENTWALL_BRICK_JS_URL || 'https://api.paymentwall.com/brick/build/brick-default.1.5.0.min.js',
      },
      app: {
        url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        env: (process.env.NODE_ENV as 'development' | 'production' | 'test') || 'development',
      },
    };
  }

  private validateConfiguration(): void {
    const errors: string[] = [];

    // Validate Paymentwall configuration
    if (!this.config.paymentwall.projectKey) {
      errors.push('PAYMENTWALL_PROJECT_KEY is required');
    }
    if (!this.config.paymentwall.secretKey) {
      errors.push('PAYMENTWALL_SECRET_KEY is required');
    }
    if (!['test', 'production'].includes(this.config.paymentwall.mode)) {
      errors.push('NEXT_PUBLIC_PAYMENTWALL_MODE must be "test" or "production"');
    }

    // Validate Brick configuration (if enabled)
    if (this.config.brick.enabled) {
      if (!this.config.brick.publicKey) {
        errors.push('BRICK_PUBLIC_KEY is required when Brick is enabled');
      }
      if (!this.config.brick.secretKey) {
        errors.push('BRICK_SECRET_KEY is required when Brick is enabled');
      }
    }

    // Validate application URL
    try {
      new URL(this.config.app.url);
    } catch {
      errors.push('NEXT_PUBLIC_APP_URL must be a valid URL');
    }

    if (errors.length > 0) {
      throw new Error(`Configuration validation failed:\n${errors.join('\n')}`);
    }
  }

  public getConfig(): Readonly<EnvironmentConfig> {
    if (!this.isValidated) {
      throw new Error('Configuration not validated. Use getInstance() to get validated config.');
    }
    return Object.freeze({ ...this.config });
  }

  public isPaymentwallConfigured(): boolean {
    return !!(this.config.paymentwall.projectKey && this.config.paymentwall.secretKey);
  }

  public isBrickConfigured(): boolean {
    return this.config.brick.enabled && !!(this.config.brick.publicKey && this.config.brick.secretKey);
  }

  public isProduction(): boolean {
    return this.config.paymentwall.mode === 'production' && this.config.app.env === 'production';
  }

  // Security: Safe getter methods that don't expose sensitive data in client-side
  public getPublicConfig() {
    return {
      paymentwall: {
        mode: this.config.paymentwall.mode,
      },
      brick: {
        enabled: this.config.brick.enabled,
        scriptUrl: this.config.brick.scriptUrl,
      },
      app: {
        url: this.config.app.url,
        env: this.config.app.env,
      },
    };
  }
}

export const configService = ConfigService.getInstance();
export type { EnvironmentConfig };