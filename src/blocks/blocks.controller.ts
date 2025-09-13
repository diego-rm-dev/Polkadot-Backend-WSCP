import { Controller, Get, Param, Query, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { BlocksService } from './blocks.service';

@ApiTags('blocks')
@Controller('blocks')
export class BlocksController {
  constructor(private readonly blocksService: BlocksService) {}

  @Get('latest')
  @ApiOperation({ 
    summary: '🆕 Obtener el último bloque de la red',
    description: 'Obtiene información del bloque más reciente de la red especificada incluyendo hash, número, timestamp y información básica.'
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
    description: '✅ Último bloque obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            hash: { type: 'string', example: '0x1234567890abcdef...' },
            number: { type: 'number', example: 27702530 },
            parentHash: { type: 'string', example: '0xabcdef1234567890...' },
            stateRoot: { type: 'string', example: '0x9876543210fedcba...' },
            extrinsicsRoot: { type: 'string', example: '0xfedcba0987654321...' },
            extrinsicsCount: { type: 'string', example: 'N/A (version incompatible)' },
            note: { type: 'string', example: 'Extrinsic details unavailable due to version compatibility' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo último bloque',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo último bloque' },
        error: { type: 'string', example: 'Network connection error' }
      }
    }
  })
  async getLatestBlock(@Query('network') network: string = 'testnet') {
    try {
      const result = await this.blocksService.getLatestBlock(network);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo último bloque',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('number/:number')
  @ApiOperation({ 
    summary: '🔢 Obtener bloque por número específico',
    description: 'Obtiene información detallada de un bloque específico usando su número de bloque.'
  })
  @ApiParam({ 
    name: 'number', 
    description: 'Número del bloque a consultar',
    example: '27702530' 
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
    description: '✅ Bloque obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            hash: { type: 'string', example: '0x1234567890abcdef...' },
            number: { type: 'number', example: 27702530 },
            parentHash: { type: 'string', example: '0xabcdef1234567890...' },
            stateRoot: { type: 'string', example: '0x9876543210fedcba...' },
            extrinsicsRoot: { type: 'string', example: '0xfedcba0987654321...' },
            extrinsicsCount: { type: 'string', example: 'N/A (version incompatible)' },
            note: { type: 'string', example: 'Extrinsic details unavailable due to version compatibility' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: '❌ Error obteniendo bloque por número',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Error obteniendo bloque por número' },
        error: { type: 'string', example: 'Número de bloque inválido' }
      }
    }
  })
  async getBlockByNumber(
    @Param('number') number: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const blockNumber = parseInt(number);
      if (isNaN(blockNumber)) {
        throw new Error('Número de bloque inválido');
      }
      
      const result = await this.blocksService.getBlockByNumber(blockNumber, network);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo bloque por número',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('hash/:hash')
  @ApiOperation({ 
    summary: '🔍 Obtener bloque por hash específico',
    description: 'Obtiene información detallada de un bloque específico usando su hash único.'
  })
  @ApiParam({ 
    name: 'hash', 
    description: 'Hash del bloque a consultar',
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
    description: '✅ Bloque obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            hash: { type: 'string', example: '0x1234567890abcdef...' },
            number: { type: 'number', example: 27702530 },
            parentHash: { type: 'string', example: '0xabcdef1234567890...' },
            stateRoot: { type: 'string', example: '0x9876543210fedcba...' },
            extrinsicsRoot: { type: 'string', example: '0xfedcba0987654321...' },
            extrinsicsCount: { type: 'string', example: 'N/A (version incompatible)' },
            note: { type: 'string', example: 'Extrinsic details unavailable due to version compatibility' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo bloque por hash',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo bloque por hash' },
        error: { type: 'string', example: 'Block not found' }
      }
    }
  })
  async getBlockByHash(
    @Param('hash') hash: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const result = await this.blocksService.getBlockByHash(hash, network);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo bloque por hash',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('details/:number')
  @ApiOperation({ 
    summary: '📋 Obtener detalles completos de un bloque',
    description: 'Obtiene información completa de un bloque incluyendo extrinsics, eventos, logs y metadatos detallados.'
  })
  @ApiParam({ 
    name: 'number', 
    description: 'Número del bloque a consultar',
    example: '27702530' 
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
    description: '✅ Detalles del bloque obtenidos exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            hash: { type: 'string', example: '0x1234567890abcdef...' },
            number: { type: 'number', example: 27702530 },
            parentHash: { type: 'string', example: '0xabcdef1234567890...' },
            stateRoot: { type: 'string', example: '0x9876543210fedcba...' },
            extrinsicsRoot: { type: 'string', example: '0xfedcba0987654321...' },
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
    status: 400, 
    description: '❌ Error obteniendo detalles del bloque',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Error obteniendo detalles del bloque' },
        error: { type: 'string', example: 'Número de bloque inválido' }
      }
    }
  })
  async getBlockDetails(
    @Param('number') number: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const blockNumber = parseInt(number);
      if (isNaN(blockNumber)) {
        throw new Error('Número de bloque inválido');
      }
      
      const result = await this.blocksService.getBlockByNumber(blockNumber, network);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo detalles del bloque',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('recent')
  @ApiOperation({ 
    summary: '📅 Obtener bloques recientes de la red',
    description: 'Obtiene una lista de los bloques más recientes de la red con información básica de cada bloque.'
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
    description: 'Número máximo de bloques a retornar',
    required: false,
    example: 10 
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Bloques recientes obtenidos exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            blocks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  hash: { type: 'string', example: '0x1234567890abcdef...' },
                  number: { type: 'number', example: 27702530 },
                  parentHash: { type: 'string', example: '0xabcdef1234567890...' },
                  stateRoot: { type: 'string', example: '0x9876543210fedcba...' },
                  extrinsicsRoot: { type: 'string', example: '0xfedcba0987654321...' },
                  extrinsicsCount: { type: 'string', example: 'N/A (version incompatible)' },
                  note: { type: 'string', example: 'Extrinsic details unavailable due to version compatibility' }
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
    description: '❌ Error obteniendo bloques recientes',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo bloques recientes' },
        error: { type: 'string', example: 'Network connection error' }
      }
    }
  })
  async getRecentBlocks(
    @Query('network') network: string = 'testnet',
    @Query('limit') limit: number = 10,
  ) {
    try {
      const result = await this.blocksService.getRecentBlocks(limit, network);
      
      return {
        success: true,
        data: {
          blocks: result,
          count: result.length,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo bloques recientes',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('range/:start/:end')
  @ApiOperation({ 
    summary: '📊 Obtener rango de bloques específico',
    description: 'Obtiene información de un rango específico de bloques. El rango máximo permitido es de 100 bloques.'
  })
  @ApiParam({ 
    name: 'start', 
    description: 'Número de bloque inicial del rango',
    example: '27702520' 
  })
  @ApiParam({ 
    name: 'end', 
    description: 'Número de bloque final del rango',
    example: '27702530' 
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
    description: '✅ Rango de bloques obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            blocks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  hash: { type: 'string', example: '0x1234567890abcdef...' },
                  number: { type: 'number', example: 27702530 },
                  parentHash: { type: 'string', example: '0xabcdef1234567890...' },
                  stateRoot: { type: 'string', example: '0x9876543210fedcba...' },
                  extrinsicsRoot: { type: 'string', example: '0xfedcba0987654321...' },
                  extrinsicsCount: { type: 'string', example: 'N/A (version incompatible)' },
                  note: { type: 'string', example: 'Extrinsic details unavailable due to version compatibility' }
                }
              }
            },
            count: { type: 'number', example: 11 },
            startBlock: { type: 'number', example: 27702520 },
            endBlock: { type: 'number', example: 27702530 }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: '❌ Error obteniendo rango de bloques',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Error obteniendo rango de bloques' },
        error: { type: 'string', example: 'El rango no puede ser mayor a 100 bloques' }
      }
    }
  })
  async getBlockRange(
    @Param('start') start: string,
    @Param('end') end: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const startBlock = parseInt(start);
      const endBlock = parseInt(end);
      
      if (isNaN(startBlock) || isNaN(endBlock)) {
        throw new Error('Números de bloque inválidos');
      }
      
      if (startBlock > endBlock) {
        throw new Error('El bloque inicial no puede ser mayor al final');
      }
      
      if (endBlock - startBlock > 100) {
        throw new Error('El rango no puede ser mayor a 100 bloques');
      }
      
      const result = await this.blocksService.getBlockRange(startBlock, endBlock, network);
      
      return {
        success: true,
        data: {
          blocks: result,
          count: result.length,
          startBlock,
          endBlock,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo rango de bloques',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('metrics')
  @ApiOperation({ 
    summary: '📈 Obtener métricas detalladas de bloques',
    description: 'Obtiene estadísticas y métricas de la red de bloques incluyendo tiempo promedio de bloque, throughput y estadísticas de la cadena.'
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
    description: '✅ Métricas de bloques obtenidas exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            currentBlock: { type: 'number', example: 27702530 },
            finalizedBlock: { type: 'number', example: 27702527 },
            averageBlockTime: { type: 'number', example: 6.0 },
            throughput: { type: 'number', example: 10.0 },
            totalBlocks: { type: 'number', example: 27702530 },
            network: { type: 'string', example: 'testnet' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo métricas de bloques',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo métricas de bloques' },
        error: { type: 'string', example: 'Network connection error' }
      }
    }
  })
  async getBlockMetrics(@Query('network') network: string = 'testnet') {
    try {
      const result = await this.blocksService.getBlockMetrics(network);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo métricas de bloques',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('search')
  @ApiOperation({ 
    summary: '🔍 Buscar bloques por hash o número',
    description: 'Busca bloques específicos usando hash de bloque, número de bloque o hash de transacción. El término de búsqueda debe tener al menos 3 caracteres.'
  })
  @ApiQuery({ 
    name: 'q', 
    description: 'Término de búsqueda (hash de bloque, número de bloque, o hash de transacción)',
    example: '27702530' 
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
    description: 'Número máximo de resultados a retornar',
    required: false,
    example: 10 
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Búsqueda completada exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            query: { type: 'string', example: '27702530' },
            results: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  hash: { type: 'string', example: '0x1234567890abcdef...' },
                  number: { type: 'number', example: 27702530 },
                  parentHash: { type: 'string', example: '0xabcdef1234567890...' },
                  stateRoot: { type: 'string', example: '0x9876543210fedcba...' },
                  extrinsicsRoot: { type: 'string', example: '0xfedcba0987654321...' },
                  extrinsicsCount: { type: 'string', example: 'N/A (version incompatible)' },
                  note: { type: 'string', example: 'Extrinsic details unavailable due to version compatibility' }
                }
              }
            },
            count: { type: 'number', example: 1 }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: '❌ Error buscando bloques',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Error buscando bloques' },
        error: { type: 'string', example: 'El término de búsqueda debe tener al menos 3 caracteres' }
      }
    }
  })
  async searchBlocks(
    @Query('q') query: string,
    @Query('network') network: string = 'testnet',
    @Query('limit') limit: number = 10,
  ) {
    try {
      if (!query || query.length < 3) {
        throw new Error('El término de búsqueda debe tener al menos 3 caracteres');
      }
      
      const result = await this.blocksService.searchBlocks(query, network, limit);
      
      return {
        success: true,
        data: {
          query,
          results: result,
          count: result.length,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error buscando bloques',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
