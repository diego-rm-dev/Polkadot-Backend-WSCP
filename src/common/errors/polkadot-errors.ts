import { HttpException, HttpStatus } from '@nestjs/common';

export enum PolkadotErrorCode {
  // Connection Errors
  CONNECTION_FAILED = 'POLKADOT_CONNECTION_FAILED',
  CONNECTION_TIMEOUT = 'POLKADOT_CONNECTION_TIMEOUT',
  CONNECTION_LOST = 'POLKADOT_CONNECTION_LOST',
  
  // RPC Errors
  RPC_ERROR = 'POLKADOT_RPC_ERROR',
  RPC_TIMEOUT = 'POLKADOT_RPC_TIMEOUT',
  RPC_RATE_LIMITED = 'POLKADOT_RPC_RATE_LIMITED',
  RPC_UNAVAILABLE = 'POLKADOT_RPC_UNAVAILABLE',
  
  // Account Errors
  INVALID_ADDRESS = 'POLKADOT_INVALID_ADDRESS',
  INVALID_MNEMONIC = 'POLKADOT_INVALID_MNEMONIC',
  ACCOUNT_NOT_FOUND = 'POLKADOT_ACCOUNT_NOT_FOUND',
  INSUFFICIENT_BALANCE = 'POLKADOT_INSUFFICIENT_BALANCE',
  
  // Transaction Errors
  TRANSACTION_FAILED = 'POLKADOT_TRANSACTION_FAILED',
  TRANSACTION_TIMEOUT = 'POLKADOT_TRANSACTION_TIMEOUT',
  INVALID_TRANSACTION = 'POLKADOT_INVALID_TRANSACTION',
  TRANSACTION_NOT_FOUND = 'POLKADOT_TRANSACTION_NOT_FOUND',
  
  // Block Errors
  BLOCK_NOT_FOUND = 'POLKADOT_BLOCK_NOT_FOUND',
  INVALID_BLOCK_NUMBER = 'POLKADOT_INVALID_BLOCK_NUMBER',
  INVALID_BLOCK_HASH = 'POLKADOT_INVALID_BLOCK_HASH',
  BLOCK_FETCH_FAILED = 'POLKADOT_BLOCK_FETCH_FAILED',
  
  // Staking Errors
  STAKING_QUERY_FAILED = 'POLKADOT_STAKING_QUERY_FAILED',
  VALIDATOR_NOT_FOUND = 'POLKADOT_VALIDATOR_NOT_FOUND',
  INVALID_STAKING_AMOUNT = 'POLKADOT_INVALID_STAKING_AMOUNT',
  INVALID_VALIDATOR_LIST = 'POLKADOT_INVALID_VALIDATOR_LIST',
  
  // Network Errors
  NETWORK_UNAVAILABLE = 'POLKADOT_NETWORK_UNAVAILABLE',
  NETWORK_SYNC_ISSUE = 'POLKADOT_NETWORK_SYNC_ISSUE',
  UNSUPPORTED_NETWORK = 'POLKADOT_UNSUPPORTED_NETWORK',
  
  // SDK Errors
  SDK_INITIALIZATION_FAILED = 'POLKADOT_SDK_INITIALIZATION_FAILED',
  SDK_VERSION_MISMATCH = 'POLKADOT_SDK_VERSION_MISMATCH',
  SDK_METADATA_ERROR = 'POLKADOT_SDK_METADATA_ERROR',
  
  // Generic Errors
  UNKNOWN_ERROR = 'POLKADOT_UNKNOWN_ERROR',
  SERVICE_UNAVAILABLE = 'POLKADOT_SERVICE_UNAVAILABLE',
  INTERNAL_ERROR = 'POLKADOT_INTERNAL_ERROR',
}

export class PolkadotError extends HttpException {
  public readonly code: PolkadotErrorCode;
  public readonly originalError?: Error;
  public readonly context?: Record<string, any>;
  public readonly retryable: boolean;
  public readonly timestamp: Date;

  constructor(
    code: PolkadotErrorCode,
    message: string,
    statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    originalError?: Error,
    context?: Record<string, any>,
    retryable: boolean = false,
  ) {
    super(
      {
        success: false,
        code,
        message,
        timestamp: new Date().toISOString(),
        context,
        retryable,
      },
      statusCode,
    );
    
    this.code = code;
    this.originalError = originalError;
    this.context = context;
    this.retryable = retryable;
    this.timestamp = new Date();
  }

  static fromError(error: Error, context?: Record<string, any>): PolkadotError {
    const errorMessage = error.message.toLowerCase();
    
    // Connection errors
    if (errorMessage.includes('connection') || errorMessage.includes('connect')) {
      return new PolkadotError(
        PolkadotErrorCode.CONNECTION_FAILED,
        `Error de conexión: ${error.message}`,
        HttpStatus.SERVICE_UNAVAILABLE,
        error,
        context,
        true,
      );
    }
    
    // Timeout errors
    if (errorMessage.includes('timeout') || errorMessage.includes('timed out')) {
      return new PolkadotError(
        PolkadotErrorCode.RPC_TIMEOUT,
        `Timeout en la operación: ${error.message}`,
        HttpStatus.REQUEST_TIMEOUT,
        error,
        context,
        true,
      );
    }
    
    // RPC errors
    if (errorMessage.includes('rpc') || errorMessage.includes('remote procedure call')) {
      return new PolkadotError(
        PolkadotErrorCode.RPC_ERROR,
        `Error RPC: ${error.message}`,
        HttpStatus.BAD_GATEWAY,
        error,
        context,
        true,
      );
    }
    
    // Account errors
    if (errorMessage.includes('invalid') && errorMessage.includes('address')) {
      return new PolkadotError(
        PolkadotErrorCode.INVALID_ADDRESS,
        `Dirección inválida: ${error.message}`,
        HttpStatus.BAD_REQUEST,
        error,
        context,
        false,
      );
    }
    
    if (errorMessage.includes('mnemonic')) {
      return new PolkadotError(
        PolkadotErrorCode.INVALID_MNEMONIC,
        `Mnemonic inválido: ${error.message}`,
        HttpStatus.BAD_REQUEST,
        error,
        context,
        false,
      );
    }
    
    // Transaction errors
    if (errorMessage.includes('transaction') || errorMessage.includes('extrinsic')) {
      return new PolkadotError(
        PolkadotErrorCode.TRANSACTION_FAILED,
        `Error en transacción: ${error.message}`,
        HttpStatus.BAD_REQUEST,
        error,
        context,
        false,
      );
    }
    
    // Block errors
    if (errorMessage.includes('block')) {
      return new PolkadotError(
        PolkadotErrorCode.BLOCK_FETCH_FAILED,
        `Error obteniendo bloque: ${error.message}`,
        HttpStatus.NOT_FOUND,
        error,
        context,
        true,
      );
    }
    
    // Staking errors
    if (errorMessage.includes('staking') || errorMessage.includes('validator')) {
      return new PolkadotError(
        PolkadotErrorCode.STAKING_QUERY_FAILED,
        `Error en consulta de staking: ${error.message}`,
        HttpStatus.BAD_REQUEST,
        error,
        context,
        true,
      );
    }
    
    // Network errors
    if (errorMessage.includes('network') || errorMessage.includes('chain')) {
      return new PolkadotError(
        PolkadotErrorCode.NETWORK_UNAVAILABLE,
        `Error de red: ${error.message}`,
        HttpStatus.SERVICE_UNAVAILABLE,
        error,
        context,
        true,
      );
    }
    
    // SDK errors
    if (errorMessage.includes('sdk') || errorMessage.includes('api')) {
      return new PolkadotError(
        PolkadotErrorCode.SDK_INITIALIZATION_FAILED,
        `Error del SDK: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
        error,
        context,
        false,
      );
    }
    
    // Default error
    return new PolkadotError(
      PolkadotErrorCode.UNKNOWN_ERROR,
      `Error desconocido: ${error.message}`,
      HttpStatus.INTERNAL_SERVER_ERROR,
      error,
      context,
      false,
    );
  }
}

export class RetryableError extends PolkadotError {
  constructor(
    code: PolkadotErrorCode,
    message: string,
    originalError?: Error,
    context?: Record<string, any>,
  ) {
    super(code, message, HttpStatus.SERVICE_UNAVAILABLE, originalError, context, true);
  }
}

export class NonRetryableError extends PolkadotError {
  constructor(
    code: PolkadotErrorCode,
    message: string,
    statusCode: HttpStatus = HttpStatus.BAD_REQUEST,
    originalError?: Error,
    context?: Record<string, any>,
  ) {
    super(code, message, statusCode, originalError, context, false);
  }
}
