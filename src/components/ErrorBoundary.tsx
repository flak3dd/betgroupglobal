'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  level?: 'page' | 'component' | 'critical';
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Generate unique error ID for tracking
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      hasError: true,
      error,
      errorId,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error details
    console.error('ErrorBoundary caught an error:', error);
    console.error('Error Info:', errorInfo);

    this.setState({
      error,
      errorInfo,
    });

    // Call custom error handler if provided
    this.props.onError?.(error, errorInfo);

    // In production, send error to monitoring service
    if (process.env.NODE_ENV === 'production') {
      this.reportError(error, errorInfo);
    }
  }

  private reportError = async (error: Error, errorInfo: ErrorInfo) => {
    try {
      // Send error to your monitoring service (Sentry, LogRocket, etc.)
      const errorData = {
        message: error.message,
        stack: error.stack,
        componentStack: errorInfo.componentStack,
        errorId: this.state.errorId,
        url: window.location.href,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
        level: this.props.level || 'component',
      };

      // Replace with your actual error reporting endpoint
      await fetch('/api/errors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(errorData),
      });
    } catch (reportingError) {
      console.error('Failed to report error:', reportingError);
    }
  };

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    });
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Different UI based on error level
      if (this.props.level === 'critical') {
        return this.renderCriticalError();
      }

      if (this.props.level === 'page') {
        return this.renderPageError();
      }

      // Default component-level error
      return this.renderComponentError();
    }

    return this.props.children;
  }

  private renderCriticalError() {
    return (
      <div className="min-h-screen bg-gradient-to-b from-red-900/20 to-black flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-8">
            <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-white mb-2">
              Critical Error
            </h1>
            <p className="text-gray-300 mb-6">
              A critical error has occurred. The application needs to be reloaded.
            </p>
            <div className="space-y-3">
              <button
                onClick={this.handleReload}
                className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors flex items-center justify-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Application</span>
              </button>
              <p className="text-xs text-gray-500">
                Error ID: {this.state.errorId}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  private renderPageError() {
    return (
      <div className="min-h-screen bg-gradient-to-b from-dark-50 to-dark-100 flex items-center justify-center p-4">
        <div className="max-w-lg w-full text-center">
          <div className="glass-dark rounded-2xl p-8">
            <Bug className="w-12 h-12 text-primary-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-white mb-2">
              Something went wrong
            </h1>
            <p className="text-gray-400 mb-6">
              We encountered an error while loading this page. Please try again or go back to the homepage.
            </p>
            <div className="space-y-3">
              <button
                onClick={this.handleRetry}
                className="w-full btn-glow py-3 flex items-center justify-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Try Again</span>
              </button>
              <button
                onClick={this.handleGoHome}
                className="w-full glass border border-white/10 text-white py-3 px-6 rounded-xl hover:bg-white/5 transition-colors flex items-center justify-center space-x-2"
              >
                <Home className="w-4 h-4" />
                <span>Go to Homepage</span>
              </button>
            </div>
            {process.env.NODE_ENV === 'development' && (
              <details className="mt-6 text-left">
                <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-400">
                  Error Details (Development)
                </summary>
                <div className="mt-2 p-3 bg-black/20 rounded-lg text-xs text-gray-400 font-mono overflow-auto max-h-40">
                  <div className="mb-2">
                    <strong>Error:</strong> {this.state.error?.message}
                  </div>
                  <div>
                    <strong>Stack:</strong>
                    <pre className="whitespace-pre-wrap mt-1">
                      {this.state.error?.stack}
                    </pre>
                  </div>
                </div>
              </details>
            )}
          </div>
        </div>
      </div>
    );
  }

  private renderComponentError() {
    return (
      <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 m-4">
        <div className="flex items-center space-x-3">
          <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-red-400">
              Component Error
            </h3>
            <p className="text-xs text-red-300 mt-1">
              This component encountered an error and couldn't render properly.
            </p>
          </div>
          <button
            onClick={this.handleRetry}
            className="text-red-400 hover:text-red-300 text-sm font-medium flex items-center space-x-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Retry</span>
          </button>
        </div>
        {process.env.NODE_ENV === 'development' && this.state.error && (
          <div className="mt-3 p-2 bg-black/20 rounded text-xs text-red-300 font-mono">
            {this.state.error.message}
          </div>
        )}
      </div>
    );
  }
}

// Specialized error boundaries for different use cases
export const PaymentErrorBoundary: React.FC<{ children: ReactNode }> = ({ children }) => (
  <ErrorBoundary
    level="component"
    onError={(error, errorInfo) => {
      // Special handling for payment errors
      console.error('Payment component error:', error);
      // Could send to payment monitoring service
    }}
    fallback={
      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-6 text-center">
        <AlertTriangle className="w-8 h-8 text-yellow-500 mx-auto mb-3" />
        <h3 className="text-lg font-semibold text-white mb-2">Payment Error</h3>
        <p className="text-gray-400 mb-4">
          There was an issue with the payment component. Please refresh the page and try again.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="btn-glow py-2 px-4 text-sm"
        >
          Refresh Page
        </button>
      </div>
    }
  >
    {children}
  </ErrorBoundary>
);

export default ErrorBoundary;