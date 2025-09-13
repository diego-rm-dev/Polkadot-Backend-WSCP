import { Injectable, Logger, HttpStatus } from '@nestjs/common';
import { PolkadotError, PolkadotErrorCode, RetryableError, NonRetryableError } from '../errors/polkadot-errors';

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

export interface CircuitBreakerConfig {
  failureThreshold: number;
  recoveryTimeout: number;
  monitoringPeriod: number;
}

@Injectable()
export class ErrorHandlerService {
  private readonly logger = new Logger(ErrorHandlerService.name);
  private readonly circuitBreakers = new Map<string, CircuitBreakerState>();
  
  private readonly defaultRetryConfig: RetryConfig = {
    maxRetries: 3,
    baseDelay: 1000,
    maxDelay: 10000,
    backoffMultiplier: 2,
  };
  
  private readonly defaultCircuitBreakerConfig: CircuitBreakerConfig = {
    failureThreshold: 5,
    recoveryTimeout: 30000,
    monitoringPeriod: 60000,
  };

  async executeWithRetry<T>(
    operation: () => Promise<T>,
    context: string,
    retryConfig?: Partial<RetryConfig>,
  ): Promise<T> {
    const config = { ...this.defaultRetryConfig, ...retryConfig };
    let lastError: Error;
    
    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
      try {
        // Check circuit breaker
        if (this.isCircuitBreakerOpen(context)) {
          throw new RetryableError(
            PolkadotErrorCode.SERVICE_UNAVAILABLE,
            `Circuit breaker is open for ${context}`,
            undefined,
            { context, attempt },
          );
        }
        
        const result = await operation();
        
        // Reset circuit breaker on success
        this.resetCircuitBreaker(context);
        
        if (attempt > 0) {
          this.logger.log(`Operation succeeded on attempt ${attempt + 1} for ${context}`);
        }
        
        return result;
      } catch (error) {
        lastError = error;
        
        // Record failure for circuit breaker
        this.recordFailure(context);
        
        // Check if error is retryable
        if (!this.isRetryableError(error) || attempt === config.maxRetries) {
          this.logger.error(`Operation failed permanently for ${context}:`, error.message);
          throw this.wrapError(error, context);
        }
        
        // Calculate delay with exponential backoff
        const delay = Math.min(
          config.baseDelay * Math.pow(config.backoffMultiplier, attempt),
          config.maxDelay,
        );
        
        this.logger.warn(
          `Operation failed for ${context}, retrying in ${delay}ms (attempt ${attempt + 1}/${config.maxRetries + 1}):`,
          error.message,
        );
        
        await this.sleep(delay);
      }
    }
    
    throw this.wrapError(lastError, context);
  }

  private isRetryableError(error: any): boolean {
    if (error instanceof PolkadotError) {
      return error.retryable;
    }
    
    const errorMessage = error.message?.toLowerCase() || '';
    
    // Retryable error patterns
    const retryablePatterns = [
      'timeout',
      'connection',
      'network',
      'rpc',
      'temporary',
      'unavailable',
      'rate limit',
      'too many requests',
      'service unavailable',
      'gateway timeout',
      'bad gateway',
    ];
    
    return retryablePatterns.some(pattern => errorMessage.includes(pattern));
  }

  private wrapError(error: Error, context: string): PolkadotError {
    if (error instanceof PolkadotError) {
      return error;
    }
    
    return PolkadotError.fromError(error, { context });
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Circuit Breaker Implementation
  private isCircuitBreakerOpen(context: string): boolean {
    const state = this.circuitBreakers.get(context);
    if (!state) return false;
    
    if (state.state === 'OPEN') {
      if (Date.now() - state.lastFailureTime > this.defaultCircuitBreakerConfig.recoveryTimeout) {
        state.state = 'HALF_OPEN';
        this.logger.log(`Circuit breaker for ${context} moved to HALF_OPEN state`);
        return false;
      }
      return true;
    }
    
    return false;
  }

  private recordFailure(context: string): void {
    const state = this.circuitBreakers.get(context) || {
      state: 'CLOSED' as const,
      failureCount: 0,
      lastFailureTime: 0,
      successCount: 0,
    };
    
    state.failureCount++;
    state.lastFailureTime = Date.now();
    
    if (state.failureCount >= this.defaultCircuitBreakerConfig.failureThreshold) {
      state.state = 'OPEN';
      this.logger.warn(`Circuit breaker for ${context} moved to OPEN state due to ${state.failureCount} failures`);
    }
    
    this.circuitBreakers.set(context, state);
  }

  private resetCircuitBreaker(context: string): void {
    const state = this.circuitBreakers.get(context);
    if (state) {
      state.failureCount = 0;
      state.successCount++;
      state.state = 'CLOSED';
      this.circuitBreakers.set(context, state);
    }
  }

  // Health check methods
  getCircuitBreakerStatus(context: string): any {
    const state = this.circuitBreakers.get(context);
    return state ? {
      state: state.state,
      failureCount: state.failureCount,
      successCount: state.successCount,
      lastFailureTime: new Date(state.lastFailureTime).toISOString(),
    } : null;
  }

  getAllCircuitBreakerStatuses(): Record<string, any> {
    const statuses: Record<string, any> = {};
    for (const [context, state] of this.circuitBreakers.entries()) {
      statuses[context] = {
        state: state.state,
        failureCount: state.failureCount,
        successCount: state.successCount,
        lastFailureTime: new Date(state.lastFailureTime).toISOString(),
      };
    }
    return statuses;
  }

  // Utility methods for common error scenarios
  handleConnectionError(error: Error, context: string): PolkadotError {
    return new RetryableError(
      PolkadotErrorCode.CONNECTION_FAILED,
      `Error de conexión en ${context}: ${error.message}`,
      error,
      { context, type: 'connection' },
    );
  }

  handleRpcError(error: Error, context: string): PolkadotError {
    return new RetryableError(
      PolkadotErrorCode.RPC_ERROR,
      `Error RPC en ${context}: ${error.message}`,
      error,
      { context, type: 'rpc' },
    );
  }

  handleValidationError(error: Error, context: string): PolkadotError {
    return new NonRetryableError(
      PolkadotErrorCode.INVALID_ADDRESS,
      `Error de validación en ${context}: ${error.message}`,
      HttpStatus.BAD_REQUEST,
      error,
      { context, type: 'validation' },
    );
  }

  handleTimeoutError(error: Error, context: string): PolkadotError {
    return new RetryableError(
      PolkadotErrorCode.RPC_TIMEOUT,
      `Timeout en ${context}: ${error.message}`,
      error,
      { context, type: 'timeout' },
    );
  }

  handleNetworkError(error: Error, context: string): PolkadotError {
    return new RetryableError(
      PolkadotErrorCode.NETWORK_UNAVAILABLE,
      `Error de red en ${context}: ${error.message}`,
      error,
      { context, type: 'network' },
    );
  }
}

interface CircuitBreakerState {
  state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  failureCount: number;
  lastFailureTime: number;
  successCount: number;
}
