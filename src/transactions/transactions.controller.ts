import { Controller, Get, Post, Body, Param, Query, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { TransactionsService, TransferParams } from './transactions.service';
import { TransferDto, EstimateFeeDto } from '../common/dto/transfer.dto';

@ApiTags('transactions')
@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post('transfer')
  @ApiOperation({ 
    summary: '💸 Realizar una transferencia de tokens',
    description: 'Realiza una transferencia de tokens entre cuentas en la red especificada. Requiere el mnemonic de la cuenta origen para firmar la transacción.'
  })
  @ApiBody({ 
    type: TransferDto,
    schema: {
      type: 'object',
      properties: {
        from: { 
          type: 'string', 
          example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
          description: 'Dirección de la cuenta origen' 
        },
        to: { 
          type: 'string', 
          example: '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty',
          description: 'Dirección de la cuenta destino' 
        },
        amount: { 
          type: 'string', 
          example: '1000000000000',
          description: 'Cantidad a transferir en unidades más pequeñas' 
        },
        mnemonic: { 
          type: 'string', 
          example: 'bright shove bus avoid act zero bag female leisure easily festival manage',
          description: 'Mnemonic de la cuenta origen para firmar' 
        },
        network: { 
          type: 'string', 
          example: 'testnet',
          description: 'Red a usar (testnet, mainnet, kusama)',
          enum: ['testnet', 'mainnet', 'kusama']
        }
      },
      required: ['from', 'to', 'amount', 'mnemonic']
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: '✅ Transferencia realizada exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Transferencia realizada exitosamente' },
        data: {
          type: 'object',
          properties: {
            hash: { type: 'string', example: '0x1234567890abcdef...' },
            from: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            to: { type: 'string', example: '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty' },
            amount: { type: 'string', example: '1000000000000' },
            network: { type: 'string', example: 'testnet' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: '❌ Error en la transferencia',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Error realizando transferencia' },
        error: { type: 'string', example: 'Insufficient balance' }
      }
    }
  })
  async transfer(@Body() transferDto: TransferDto) {
    try {
      const result = await this.transactionsService.transfer(transferDto);
      
      return {
        success: true,
        message: 'Transferencia realizada exitosamente',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error realizando transferencia',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('estimate-fee')
  @ApiOperation({ 
    summary: '💰 Estimar comisión de transferencia',
    description: 'Estima la comisión que se cobrará por realizar una transferencia sin ejecutar la transacción. Útil para calcular costos antes de enviar.'
  })
  @ApiBody({ 
    type: EstimateFeeDto,
    schema: {
      type: 'object',
      properties: {
        from: { 
          type: 'string', 
          example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
          description: 'Dirección de la cuenta origen' 
        },
        to: { 
          type: 'string', 
          example: '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty',
          description: 'Dirección de la cuenta destino' 
        },
        amount: { 
          type: 'string', 
          example: '1000000000000',
          description: 'Cantidad a transferir' 
        },
        network: { 
          type: 'string', 
          example: 'testnet',
          description: 'Red a usar',
          enum: ['testnet', 'mainnet', 'kusama']
        }
      },
      required: ['from', 'to', 'amount']
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Comisión estimada exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            from: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            to: { type: 'string', example: '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty' },
            amount: { type: 'string', example: '1000000000000' },
            fee: { type: 'string', example: '10000000000' },
            weight: { type: 'string', example: 'Weight{refTime: 1000000000, proofSize: 0}' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: '❌ Error estimando comisión',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Error estimando comisión' },
        error: { type: 'string', example: 'Invalid parameters' }
      }
    }
  })
  async estimateTransferFee(@Body() estimateFeeDto: EstimateFeeDto) {
    try {
      const result = await this.transactionsService.estimateTransferFee(estimateFeeDto);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error estimando comisión',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('status/:hash')
  @ApiOperation({ 
    summary: '📊 Obtener estado de una transacción',
    description: 'Obtiene el estado actual de una transacción específica incluyendo si fue incluida en un bloque, confirmaciones y estado final.'
  })
  @ApiParam({ 
    name: 'hash', 
    description: 'Hash de la transacción',
    example: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef' 
  })
  @ApiQuery({ 
    name: 'network', 
    description: 'Red a consultar',
    enum: ['testnet', 'mainnet', 'kusama'],
    required: false,
    example: 'testnet' 
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Estado de transacción obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            hash: { type: 'string', example: '0x1234567890abcdef...' },
            status: { type: 'string', example: 'success' },
            blockNumber: { type: 'number', example: 27702530 },
            blockHash: { type: 'string', example: '0xabcdef1234567890...' },
            confirmations: { type: 'number', example: 5 }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo estado de transacción',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo estado de transacción' },
        error: { type: 'string', example: 'Transaction not found' }
      }
    }
  })
  async getTransactionStatus(
    @Param('hash') hash: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const result = await this.transactionsService.getTransactionStatus(hash, network);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo estado de transacción',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('details/:hash')
  @ApiOperation({ 
    summary: '🔍 Obtener detalles completos de una transacción',
    description: 'Obtiene información detallada de una transacción incluyendo extrinsics, eventos, logs y metadatos completos.'
  })
  @ApiParam({ 
    name: 'hash', 
    description: 'Hash de la transacción',
    example: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef' 
  })
  @ApiQuery({ 
    name: 'network', 
    description: 'Red a consultar',
    enum: ['testnet', 'mainnet', 'kusama'],
    required: false,
    example: 'testnet' 
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Detalles de transacción obtenidos exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            hash: { type: 'string', example: '0x1234567890abcdef...' },
            blockNumber: { type: 'number', example: 27702530 },
            blockHash: { type: 'string', example: '0xabcdef1234567890...' },
            extrinsics: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  method: { type: 'string', example: 'balances.transfer' },
                  signer: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
                  args: { type: 'object' }
                }
              }
            },
            events: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  method: { type: 'string', example: 'balances.Transfer' },
                  data: { type: 'object' }
                }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo detalles de transacción',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo detalles de transacción' },
        error: { type: 'string', example: 'Transaction not found' }
      }
    }
  })
  async getTransactionDetails(
    @Param('hash') hash: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const result = await this.transactionsService.getTransactionDetails(hash, network);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo detalles de transacción',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('recent')
  @ApiOperation({ 
    summary: '🕒 Obtener transacciones recientes de la red',
    description: 'Obtiene las transacciones más recientes de la red especificada con información básica de cada transacción.'
  })
  @ApiQuery({ 
    name: 'network', 
    description: 'Red a consultar',
    enum: ['testnet', 'mainnet', 'kusama'],
    required: false,
    example: 'testnet' 
  })
  @ApiQuery({ 
    name: 'limit', 
    description: 'Número máximo de transacciones a retornar',
    required: false,
    example: 10 
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Transacciones recientes obtenidas exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            transactions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  hash: { type: 'string', example: '0x1234567890abcdef...' },
                  blockNumber: { type: 'number', example: 27702530 },
                  method: { type: 'string', example: 'balances.transfer' },
                  signer: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
                  timestamp: { type: 'string', example: '2025-09-12T22:16:53.000Z' }
                }
              }
            },
            count: { type: 'number', example: 10 }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo transacciones recientes',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo transacciones recientes' },
        error: { type: 'string', example: 'Network connection error' }
      }
    }
  })
  async getRecentTransactions(
    @Query('network') network: string = 'testnet',
    @Query('limit') limit: number = 10,
  ) {
    try {
      const result = await this.transactionsService.getRecentTransactions(network, limit);
      
      return {
        success: true,
        data: {
          transactions: result,
          count: result.length,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo transacciones recientes',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('history/:address')
  @ApiOperation({ 
    summary: '📜 Obtener historial de transacciones de una dirección',
    description: 'Obtiene el historial completo de transacciones de una dirección específica incluyendo transacciones enviadas y recibidas.'
  })
  @ApiParam({ 
    name: 'address', 
    description: 'Dirección de la cuenta',
    example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' 
  })
  @ApiQuery({ 
    name: 'network', 
    description: 'Red a consultar',
    enum: ['testnet', 'mainnet', 'kusama'],
    required: false,
    example: 'testnet' 
  })
  @ApiQuery({ 
    name: 'limit', 
    description: 'Número máximo de transacciones a retornar',
    required: false,
    example: 10 
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Historial de transacciones obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            address: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            transactions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  hash: { type: 'string', example: '0x1234567890abcdef...' },
                  blockNumber: { type: 'number', example: 27702530 },
                  type: { type: 'string', example: 'transfer' },
                  from: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
                  to: { type: 'string', example: '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty' },
                  amount: { type: 'string', example: '1000000000000' },
                  status: { type: 'string', example: 'success' }
                }
              }
            },
            count: { type: 'number', example: 5 }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo historial de transacciones',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo historial de transacciones' },
        error: { type: 'string', example: 'Address not found' }
      }
    }
  })
  async getTransactionHistory(
    @Param('address') address: string,
    @Query('network') network: string = 'testnet',
    @Query('limit') limit: number = 10,
  ) {
    try {
      const result = await this.transactionsService.getTransactionHistory(address, network, limit);
      
      return {
        success: true,
        data: {
          address,
          transactions: result,
          count: result.length,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo historial de transacciones',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
