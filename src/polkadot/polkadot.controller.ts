import { Controller, Get, Query, Param, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiParam } from '@nestjs/swagger';
import { PolkadotService } from './polkadot.service';

@ApiTags('polkadot')
@Controller('polkadot')
export class PolkadotController {
  constructor(private readonly polkadotService: PolkadotService) {}

  @Get('networks')
  @ApiOperation({ 
    summary: '🌐 Obtener información de todas las redes conectadas',
    description: 'Devuelve información completa de todas las redes Polkadot disponibles: Westend (testnet), Polkadot (mainnet) y Kusama. Incluye estado de conexión, métricas en tiempo real y información de la cadena.'
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Información de redes obtenida exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            testnet: {
              type: 'object',
              properties: {
                chainInfo: {
                  type: 'object',
                  properties: {
                    chain: { type: 'string', example: 'Westend' },
                    version: { type: 'string', example: '1.19.0-97b232bfdc4' },
                    properties: {
                      type: 'object',
                      properties: {
                        tokenSymbol: { type: 'array', items: { type: 'string' }, example: ['WND'] },
                        tokenDecimals: { type: 'array', items: { type: 'string' }, example: ['12'] },
                        ss58Format: { type: 'string', example: '42' }
                      }
                    }
                  }
                },
                status: {
                  type: 'object',
                  properties: {
                    health: { type: 'object' },
                    blockNumber: { type: 'number', example: 27702530 },
                    chain: { type: 'string', example: 'Westend' }
                  }
                },
                metrics: {
                  type: 'object',
                  properties: {
                    blockNumber: { type: 'number', example: 27702530 },
                    finalizedBlock: { type: 'number', example: 27702527 },
                    totalIssuance: { type: 'string', example: '119721277912810642' }
                  }
                },
                connected: { type: 'boolean', example: true }
              }
            },
            mainnet: {
              type: 'object',
              properties: {
                chainInfo: {
                  type: 'object',
                  properties: {
                    chain: { type: 'string', example: 'Polkadot' },
                    version: { type: 'string', example: '1.18.2-050919ba389' },
                    properties: {
                      type: 'object',
                      properties: {
                        tokenSymbol: { type: 'array', items: { type: 'string' }, example: ['DOT'] },
                        tokenDecimals: { type: 'array', items: { type: 'string' }, example: ['10'] },
                        ss58Format: { type: 'string', example: '0' }
                      }
                    }
                  }
                },
                connected: { type: 'boolean', example: true }
              }
            },
            kusama: {
              type: 'object',
              properties: {
                chainInfo: {
                  type: 'object',
                  properties: {
                    chain: { type: 'string', example: 'Kusama' },
                    version: { type: 'string', example: '1.18.2-050919ba389' },
                    properties: {
                      type: 'object',
                      properties: {
                        tokenSymbol: { type: 'array', items: { type: 'string' }, example: ['KSM'] },
                        tokenDecimals: { type: 'array', items: { type: 'string' }, example: ['12'] },
                        ss58Format: { type: 'string', example: '2' }
                      }
                    }
                  }
                },
                connected: { type: 'boolean', example: true }
              }
            }
          }
        }
      }
    }
  })
  async getNetworks() {
    try {
      const networks = ['testnet', 'mainnet', 'kusama'];
      const networkInfo = {};

      for (const network of networks) {
        try {
          const chainInfo = await this.polkadotService.getChainInfo(network);
          const status = await this.polkadotService.getNetworkStatus(network);
          const metrics = await this.polkadotService.getNetworkMetrics(network);

          networkInfo[network] = {
            chainInfo,
            status,
            metrics,
            connected: true,
          };
        } catch (error) {
          networkInfo[network] = {
            connected: false,
            error: error.message,
          };
        }
      }

      return {
        success: true,
        data: networkInfo,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo información de redes',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('chain-info/:network')
  @ApiOperation({ 
    summary: '🔗 Obtener información detallada de la cadena',
    description: 'Obtiene información completa sobre la cadena especificada incluyendo propiedades del token, versión del runtime, y configuración de la red.'
  })
  @ApiParam({
    name: 'network',
    description: 'Red a consultar',
    enum: ['testnet', 'mainnet', 'kusama'],
    example: 'testnet'
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Información de la cadena obtenida exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            chain: { type: 'string', example: 'Westend' },
            version: { type: 'string', example: '1.19.0-97b232bfdc4' },
            properties: {
              type: 'object',
              properties: {
                tokenSymbol: { type: 'array', items: { type: 'string' }, example: ['WND'] },
                tokenDecimals: { type: 'array', items: { type: 'string' }, example: ['12'] },
                ss58Format: { type: 'string', example: '42' }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo información de la cadena',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo información de la cadena' },
        error: { type: 'string', example: 'Internal Server Error' }
      }
    }
  })
  async getChainInfo(@Param('network') network: string) {
    try {
      const chainInfo = await this.polkadotService.getChainInfo(network);
      return {
        success: true,
        data: chainInfo,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo información de la cadena',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('status/:network')
  @ApiOperation({ 
    summary: '📊 Obtener estado de la red en tiempo real',
    description: 'Obtiene el estado actual de la red incluyendo salud de la conexión, número de bloques, peers conectados y estado de sincronización.'
  })
  @ApiParam({
    name: 'network',
    description: 'Red a consultar',
    enum: ['testnet', 'mainnet', 'kusama'],
    example: 'testnet'
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Estado de la red obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            health: { type: 'object', example: { isHealthy: true, peers: 0, shouldHavePeers: true } },
            blockNumber: { type: 'number', example: 27702530 },
            chain: { type: 'string', example: 'Westend' },
            version: { type: 'string', example: '1.19.0-97b232bfdc4' },
            note: { type: 'string', example: 'Some network status queries are restricted on public RPC endpoints' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo estado de la red',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo estado de la red' },
        error: { type: 'string', example: 'Internal Server Error' }
      }
    }
  })
  async getNetworkStatus(@Param('network') network: string) {
    try {
      const status = await this.polkadotService.getNetworkStatus(network);
      return {
        success: true,
        data: status,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo estado de la red',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('metrics/:network')
  @ApiOperation({ 
    summary: '📈 Obtener métricas detalladas de la red',
    description: 'Obtiene métricas en tiempo real de la red incluyendo número de bloque actual, bloque finalizado, emisión total de tokens y estadísticas de la cadena.'
  })
  @ApiParam({
    name: 'network',
    description: 'Red a consultar',
    enum: ['testnet', 'mainnet', 'kusama'],
    example: 'testnet'
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Métricas de la red obtenidas exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            blockNumber: { type: 'number', example: 27702530 },
            finalizedBlock: { type: 'number', example: 27702527 },
            totalIssuance: { type: 'string', example: '119721277912810642' },
            timestamp: { type: 'string', example: '2025-09-12T22:16:53.000Z' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo métricas de la red',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo métricas de la red' },
        error: { type: 'string', example: 'Internal Server Error' }
      }
    }
  })
  async getNetworkMetrics(@Param('network') network: string) {
    try {
      const metrics = await this.polkadotService.getNetworkMetrics(network);
      return {
        success: true,
        data: metrics,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo métricas de la red',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('validators/:network')
  @ApiOperation({ 
    summary: '🏆 Obtener lista completa de validadores',
    description: 'Obtiene la lista de todos los validadores activos en la red con información detallada sobre sus preferencias, exposición y rendimiento.'
  })
  @ApiParam({
    name: 'network',
    description: 'Red a consultar',
    enum: ['testnet', 'mainnet', 'kusama'],
    example: 'testnet'
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Lista de validadores obtenida exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            validators: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  address: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
                  preferences: { type: 'object', example: { commission: '1000000000' } },
                  exposure: { type: 'object', example: { total: '1000000000000000', own: '1000000000000000' } },
                  identity: { type: 'object', example: null }
                }
              }
            },
            count: { type: 'number', example: 297 }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo validadores',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo validadores' },
        error: { type: 'string', example: 'Internal Server Error' }
      }
    }
  })
  async getValidators(@Param('network') network: string) {
    try {
      const validators = await this.polkadotService.getValidators(network);
      return {
        success: true,
        data: {
          validators,
          count: validators.length,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo validadores',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('era-info/:network')
  @ApiOperation({ 
    summary: '⏰ Obtener información de la era actual de staking',
    description: 'Obtiene información detallada sobre la era actual de staking incluyendo era activa, era actual y estadísticas de la era.'
  })
  @ApiParam({
    name: 'network',
    description: 'Red a consultar',
    enum: ['testnet', 'mainnet', 'kusama'],
    example: 'testnet'
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Información de la era obtenida exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            activeEra: { type: 'string', example: 'N/A (query not available)' },
            currentEra: { type: 'string', example: 'N/A (query not available)' },
            blockNumber: { type: 'number', example: 27702530 },
            note: { type: 'string', example: 'Staking era queries might be restricted or unavailable on this network version.' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo información de la era',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo información de la era' },
        error: { type: 'string', example: 'Internal Server Error' }
      }
    }
  })
  async getEraInfo(@Param('network') network: string) {
    try {
      const eraInfo = await this.polkadotService.getEraInfo(network);
      return {
        success: true,
        data: eraInfo,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo información de la era',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
