import { NextRequest, NextResponse } from 'next/server';

interface ErrorReport {
  message: string;
  stack?: string;
  componentStack?: string;
  errorId: string;
  url: string;
  userAgent: string;
  timestamp: string;
  level: 'page' | 'component' | 'critical';
  userId?: string;
  sessionId?: string;
}

export async function POST(request: NextRequest) {
  try {
    const errorReport: ErrorReport = await request.json();

    // Validate the error report
    if (!errorReport.message || !errorReport.errorId || !errorReport.url) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // In development, just log the error
    if (process.env.NODE_ENV === 'development') {
      console.error('Client Error Report:', {
        id: errorReport.errorId,
        level: errorReport.level,
        message: errorReport.message,
        url: errorReport.url,
        timestamp: errorReport.timestamp,
        userAgent: errorReport.userAgent,
      });

      if (errorReport.stack) {
        console.error('Stack trace:', errorReport.stack);
      }

      if (errorReport.componentStack) {
        console.error('Component stack:', errorReport.componentStack);
      }

      return NextResponse.json({ success: true, message: 'Error logged in development' });
    }

    // In production, send to monitoring service
    const enrichedError = {
      ...errorReport,
      environment: process.env.NODE_ENV,
      appVersion: process.env.npm_package_version || 'unknown',
      deploymentId: process.env.VERCEL_DEPLOYMENT_ID || 'unknown',
    };

    // Example: Send to Sentry, LogRocket, or custom monitoring service
    try {
      // Replace with your actual error reporting service
      await reportToMonitoringService(enrichedError);
    } catch (reportingError) {
      console.error('Failed to report error to monitoring service:', reportingError);
      // Don't fail the request if reporting fails
    }

    // Store in database for analysis (optional)
    try {
      await storeErrorInDatabase(enrichedError);
    } catch (dbError) {
      console.error('Failed to store error in database:', dbError);
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Error reported successfully',
      errorId: errorReport.errorId 
    });

  } catch (error) {
    console.error('Error handling error report:', error);
    return NextResponse.json(
      { error: 'Failed to process error report' },
      { status: 500 }
    );
  }
}

// Mock function - replace with your actual monitoring service integration
async function reportToMonitoringService(errorReport: any) {
  // Example: Sentry integration
  /*
  if (process.env.SENTRY_DSN) {
    const Sentry = require('@sentry/node');
    Sentry.captureException(new Error(errorReport.message), {
      tags: {
        level: errorReport.level,
        errorId: errorReport.errorId,
      },
      contexts: {
        error: {
          stack: errorReport.stack,
          componentStack: errorReport.componentStack,
        },
        browser: {
          userAgent: errorReport.userAgent,
          url: errorReport.url,
        },
      },
    });
  }
  */

  // Example: Custom webhook
  if (process.env.ERROR_WEBHOOK_URL) {
    await fetch(process.env.ERROR_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.ERROR_WEBHOOK_TOKEN}`,
      },
      body: JSON.stringify(errorReport),
    });
  }

  // Example: Send to Slack
  if (process.env.SLACK_ERROR_WEBHOOK) {
    const slackMessage = {
      text: `🚨 Frontend Error: ${errorReport.level}`,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Error Level:* ${errorReport.level}\n*Message:* ${errorReport.message}\n*URL:* ${errorReport.url}\n*Error ID:* ${errorReport.errorId}`,
          },
        },
      ],
    };

    await fetch(process.env.SLACK_ERROR_WEBHOOK, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(slackMessage),
    });
  }
}

// Mock function - replace with your database integration
async function storeErrorInDatabase(errorReport: any) {
  // Example: Store in your database
  /*
  const db = getDatabase();
  await db.collection('errors').add({
    ...errorReport,
    createdAt: new Date(),
  });
  */

  // For now, just log that we would store it
  console.log('Would store error in database:', errorReport.errorId);
}

// GET endpoint for error analytics (optional)
export async function GET(request: NextRequest) {
  // Only allow in development or with proper authentication
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    // Return error statistics
    const stats = {
      totalErrors: 0, // Would get from database
      errorsByLevel: {
        critical: 0,
        page: 0,
        component: 0,
      },
      recentErrors: [], // Would get from database
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching error statistics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch error statistics' },
      { status: 500 }
    );
  }
}