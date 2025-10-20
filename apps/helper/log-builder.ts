import { LogEntry } from './log.interface';

export class LogBuilder {
  static success(options: {
    service: string;
    message: string;
    context?: string;
    data?: any;
    metadata?: Record<string, any>;
    requestId?: string;
    statusCode?: number;
  }): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level: 'info',
      success: true,
      ...options,
    };
  }

  static failure(options: {
    service: string;
    message: string;
    context?: string;
    error: Error;
    metadata?: Record<string, any>;
    requestId?: string;
    statusCode?: number;
  }): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level: 'error',
      success: false,
      ...options,
    };
  }

  static warn(options: {
    service: string;
    message: string;
    context?: string;
    error: Error;
    metadata?: Record<string, any>;
    requestId?: string;
    statusCode?: number;
    success: boolean;
  }): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level: 'warn',
      ...options,
    };
  }
}
