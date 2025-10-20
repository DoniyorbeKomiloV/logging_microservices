export interface LogEntry {
  timestamp: string; // ISO string
  service: string; // microservice name
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string; // main log message
  context?: string; // controller/service/function
  requestId?: string; // for tracing
  statusCode?: number; // HTTP status if applicable
  success: boolean; // true if operation succeeded

  data?: any; // response or relevant data

  error?: Error;

  metadata?: {
    userId?: string | number;
    ip?: string;
    method?: string;
    path?: string;
    durationMs?: number;
    [key: string]: any;
  };
}
