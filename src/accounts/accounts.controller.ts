import { Controller, Get, Post, Body, Param, Query, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { AccountsService } from './accounts.service';
import { CreateAccountDto, ImportAccountDto } from '../common/dto/create-account.dto';

@ApiTags('accounts')
@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Post('create')
  @ApiOperation({ 
    summary: '👤 Crear una nueva cuenta',
    description: 'Crea una nueva cuenta de Polkadot con un mnemonic BIP39 válido. La cuenta se puede usar en todas las redes (Westend, Polkadot, Kusama).'
  })
  @ApiBody({ 
    type: CreateAccountDto,
    schema: {
      type: 'object',
      properties: {
        name: { 
          type: 'string', 
          example: 'Mi Cuenta Testnet',
          description: 'Nombre descriptivo para la cuenta'
        }
      },
      required: ['name']
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: '✅ Cuenta creada exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Cuenta creada exitosamente' },
        data: {
          type: 'object',
          properties: {
            address: { 
              type: 'string', 
              example: '5Gui3fKjC4eCciFX8UWVYxsdnzWaGJk3rVE3UDYwceXA4Mz4',
              description: 'Dirección de la cuenta en formato SS58'
            },
            mnemonic: { 
              type: 'string', 
              example: 'bright shove bus avoid act zero bag female leisure easily festival manage',
              description: 'Frase mnemónica BIP39 para recuperar la cuenta'
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: '❌ Error de validación',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Error de validación' },
        error: { type: 'string', example: 'an unknown value was passed to the validate function' }
      }
    }
  })
  async createAccount(@Body() createAccountDto: CreateAccountDto) {
    try {
      const result = await this.accountsService.createAccount(createAccountDto.name);
      
      return {
        success: true,
        message: 'Cuenta creada exitosamente',
        data: {
          address: result.address,
          mnemonic: result.mnemonic,
          // No devolvemos el keypair por seguridad
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error creando cuenta',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('import')
  @ApiOperation({ 
    summary: '📥 Importar una cuenta existente usando mnemonic',
    description: 'Importa una cuenta existente de Polkadot usando una frase mnemónica BIP39 válida. La cuenta debe existir previamente.'
  })
  @ApiBody({ 
    type: ImportAccountDto,
    schema: {
      type: 'object',
      properties: {
        mnemonic: { 
          type: 'string', 
          example: 'bright shove bus avoid act zero bag female leisure easily festival manage',
          description: 'Frase mnemónica BIP39 de 12 o 24 palabras' 
        },
        name: { 
          type: 'string', 
          example: 'Mi Cuenta Importada',
          description: 'Nombre descriptivo para la cuenta' 
        }
      },
      required: ['mnemonic', 'name']
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: '✅ Cuenta importada exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Cuenta importada exitosamente' },
        data: {
          type: 'object',
          properties: {
            address: { 
              type: 'string', 
              example: '5Gui3fKjC4eCciFX8UWVYxsdnzWaGJk3rVE3UDYwceXA4Mz4',
              description: 'Dirección de la cuenta importada' 
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: '❌ Error de validación o mnemonic inválido',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Error importando cuenta' },
        error: { type: 'string', example: 'Invalid bip39 mnemonic specified' }
      }
    }
  })
  async importAccount(@Body() importAccountDto: ImportAccountDto) {
    try {
      const result = await this.accountsService.importAccount(
        importAccountDto.mnemonic,
        importAccountDto.name,
      );
      
      return {
        success: true,
        message: 'Cuenta importada exitosamente',
        data: {
          address: result.address,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error importando cuenta',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('info/:address')
  @ApiOperation({ 
    summary: '📋 Obtener información completa de una cuenta',
    description: 'Obtiene información detallada de una cuenta incluyendo balance, nonce, información de staking y metadatos de la cuenta.'
  })
  @ApiParam({ 
    name: 'address', 
    description: 'Dirección de la cuenta en formato SS58',
    example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' 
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
    description: '✅ Información de cuenta obtenida exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            address: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            balance: {
              type: 'object',
              properties: {
                free: { type: 'string', example: '5324618933819' },
                reserved: { type: 'string', example: '180328000000000' },
                frozen: { type: 'string', example: '0' },
                total: { type: 'string', example: '185652618933819' }
              }
            },
            nonce: { type: 'number', example: 42 },
            stakingInfo: { type: 'object' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo información de cuenta',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo información de cuenta' },
        error: { type: 'string', example: 'Account not found' }
      }
    }
  })
  async getAccountInfo(
    @Param('address') address: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const accountInfo = await this.accountsService.getAccountInfo(address, network);
      
      return {
        success: true,
        data: accountInfo,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo información de cuenta',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('balance/:address')
  @ApiOperation({ 
    summary: '💰 Obtener balance de una cuenta',
    description: 'Obtiene el balance en tiempo real de una cuenta en la red especificada. Los datos son verificados directamente desde la blockchain.'
  })
  @ApiParam({ 
    name: 'address', 
    description: 'Dirección de la cuenta en formato SS58',
    example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY'
  })
  @ApiQuery({ 
    name: 'network', 
    description: 'Red a consultar (testnet, mainnet, kusama)', 
    required: false,
    example: 'testnet'
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Balance obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            address: { 
              type: 'string', 
              example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
              description: 'Dirección de la cuenta consultada'
            },
            balance: {
              type: 'object',
              properties: {
                free: { 
                  type: 'string', 
                  example: '5324618933819',
                  description: 'Balance libre disponible para transferencias'
                },
                reserved: { 
                  type: 'string', 
                  example: '180328000000000',
                  description: 'Balance reservado (staking, etc.)'
                },
                frozen: { 
                  type: 'string', 
                  example: '0',
                  description: 'Balance congelado'
                },
                total: { 
                  type: 'string', 
                  example: '185652618933819',
                  description: 'Balance total (free + reserved)'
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
    description: '❌ Error obteniendo balance',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo balance' },
        error: { type: 'string', example: 'Account not found' }
      }
    }
  })
  async getBalance(
    @Param('address') address: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const balance = await this.accountsService.getBalance(address, network);
      
      return {
        success: true,
        data: {
          address,
          balance,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo balance',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('history/:address')
  @ApiOperation({ 
    summary: '📜 Obtener historial de transacciones de una cuenta',
    description: 'Obtiene el historial de transacciones de una cuenta específica con detalles de cada transacción incluyendo hash, tipo, monto y estado.'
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
    description: '✅ Historial obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            address: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            history: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  hash: { type: 'string', example: '0x1234567890abcdef...' },
                  blockNumber: { type: 'number', example: 27702530 },
                  type: { type: 'string', example: 'transfer' },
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
    description: '❌ Error obteniendo historial de cuenta',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo historial de cuenta' },
        error: { type: 'string', example: 'Account not found' }
      }
    }
  })
  async getAccountHistory(
    @Param('address') address: string,
    @Query('network') network: string = 'testnet',
    @Query('limit') limit: number = 10,
  ) {
    try {
      const history = await this.accountsService.getAccountHistory(address, network, limit);
      
      return {
        success: true,
        data: {
          address,
          history,
          count: history.length,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo historial de cuenta',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('validate/:address')
  @ApiOperation({ 
    summary: '✅ Validar si una dirección es válida',
    description: 'Valida si una dirección está en formato SS58 válido y es compatible con las redes Polkadot.'
  })
  @ApiParam({ 
    name: 'address', 
    description: 'Dirección a validar en formato SS58',
    example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' 
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Validación completada',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            address: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            valid: { type: 'boolean', example: true },
            format: { type: 'string', example: 'SS58' },
            network: { type: 'string', example: 'Polkadot' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error validando dirección',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error validando dirección' },
        error: { type: 'string', example: 'Invalid address format' }
      }
    }
  })
  async validateAddress(@Param('address') address: string) {
    try {
      const isValid = await this.accountsService.validateAddress(address);
      
      return {
        success: true,
        data: {
          address,
          valid: isValid,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error validando dirección',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('nonce/:address')
  @ApiOperation({ 
    summary: '🔢 Obtener nonce de una cuenta',
    description: 'Obtiene el nonce actual de una cuenta, que es el número de transacciones enviadas por esa cuenta. Es necesario para crear transacciones válidas.'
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
  @ApiResponse({ 
    status: 200, 
    description: '✅ Nonce obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            address: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            nonce: { type: 'number', example: 42 },
            network: { type: 'string', example: 'testnet' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo nonce',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo nonce' },
        error: { type: 'string', example: 'Account not found' }
      }
    }
  })
  async getAccountNonce(
    @Param('address') address: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const nonce = await this.accountsService.getAccountNonce(address, network);
      
      return {
        success: true,
        data: {
          address,
          nonce,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo nonce',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('staking/:address')
  @ApiOperation({ 
    summary: '🏆 Obtener información de staking de una cuenta',
    description: 'Obtiene información detallada sobre el staking de una cuenta incluyendo bonos activos, nominaciones, recompensas y estado de staking.'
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
  @ApiResponse({ 
    status: 200, 
    description: '✅ Información de staking obtenida exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            address: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            stakingInfo: {
              type: 'object',
              properties: {
                bonded: { type: 'string', example: '1000000000000000' },
                free: { type: 'string', example: '500000000000000' },
                nominators: {
                  type: 'array',
                  items: { type: 'string' },
                  example: ['5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY']
                },
                rewards: { type: 'string', example: '50000000000000' }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo información de staking',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo información de staking' },
        error: { type: 'string', example: 'Account not found' }
      }
    }
  })
  async getAccountStakingInfo(
    @Param('address') address: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const stakingInfo = await this.accountsService.getAccountStakingInfo(address, network);
      
      return {
        success: true,
        data: {
          address,
          stakingInfo,
        },
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo información de staking',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
