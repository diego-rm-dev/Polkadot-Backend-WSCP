import { Controller, Get, Post, Body, Param, Query, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBody } from '@nestjs/swagger';
import { StakingService, BondParams, UnbondParams, NominateParams } from './staking.service';
import { BondDto, UnbondDto, NominateDto } from '../common/dto/staking.dto';

@ApiTags('staking')
@Controller('staking')
export class StakingController {
  constructor(private readonly stakingService: StakingService) {}

  @Get('overview/:network')
  @ApiOperation({ 
    summary: 'Get staking overview',
    description: 'Get complete staking overview including total staked, validators count, nominators and current era statistics.'
  })
  @ApiParam({ 
    name: 'network', 
    description: 'Red a consultar',
    enum: ['testnet', 'mainnet', 'kusama'],
    example: 'testnet' 
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Resumen de staking obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            totalIssuance: { type: 'string', example: '119721277912810642' },
            activeEra: { type: 'string', example: 'N/A (query not available)' },
            currentEra: { type: 'string', example: 'N/A (query not available)' },
            validatorsCount: { type: 'number', example: 297 },
            nominatorsCount: { type: 'string', example: 'N/A (query not available)' },
            totalStaked: { type: 'string', example: 'N/A (query not available)' },
            stakingRatio: { type: 'string', example: 'N/A' },
            note: { type: 'string', example: 'Some staking queries might be unavailable or restricted on this network version.' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo resumen de staking',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo resumen de staking' },
        error: { type: 'string', example: 'Network connection error' }
      }
    }
  })
  async getStakingOverview(@Param('network') network: string) {
    try {
      const result = await this.stakingService.getStakingOverview(network);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo resumen de staking',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('validators/:network')
  @ApiOperation({ 
    summary: '🏆 Obtener lista completa de validadores con información detallada',
    description: 'Obtiene la lista de todos los validadores activos con información detallada sobre sus preferencias, exposición, identidad y rendimiento.'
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
                  identity: { type: 'object', example: null },
                  note: { type: 'string', example: 'Error fetching details: query not available' }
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
        error: { type: 'string', example: 'Network connection error' }
      }
    }
  })
  async getValidators(@Param('network') network: string) {
    try {
      const result = await this.stakingService.getValidators(network);
      
      return {
        success: true,
        data: {
          validators: result,
          count: result.length,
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
    summary: '⏰ Obtener información detallada de la era actual de staking',
    description: 'Obtiene información completa sobre la era actual de staking incluyendo era activa, era actual, duración y estadísticas de la era.'
  })
  @ApiParam({ 
    name: 'network', 
    description: 'Red a consultar',
    enum: ['testnet', 'mainnet', 'kusama'],
    example: 'testnet' 
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Información de era obtenida exitosamente',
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
    description: '❌ Error obteniendo información de era',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo información de era' },
        error: { type: 'string', example: 'Network connection error' }
      }
    }
  })
  async getEraInfo(@Param('network') network: string) {
    try {
      const result = await this.stakingService.getEraInfo(network);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo información de era',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('info/:address')
  @ApiOperation({ 
    summary: '👤 Obtener información completa de staking de una cuenta',
    description: 'Obtiene información detallada sobre el staking de una cuenta específica incluyendo bonos activos, nominaciones, recompensas y estado de staking.'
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
  async getStakingInfo(
    @Param('address') address: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const result = await this.stakingService.getStakingInfo(address, network);
      
      return {
        success: true,
        data: {
          address,
          stakingInfo: result,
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

  @Get('rewards/:address')
  @ApiOperation({ 
    summary: '💰 Obtener recompensas de staking de una cuenta',
    description: 'Obtiene el historial y total de recompensas de staking de una cuenta específica incluyendo recompensas por era y total acumulado.'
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
    description: '✅ Recompensas de staking obtenidas exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            address: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            totalRewards: { type: 'string', example: '50000000000000' },
            rewardsByEra: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  era: { type: 'number', example: 1000 },
                  amount: { type: 'string', example: '1000000000000' },
                  validator: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' }
                }
              }
            },
            lastClaimedEra: { type: 'number', example: 999 }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo recompensas de staking',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo recompensas de staking' },
        error: { type: 'string', example: 'Account not found' }
      }
    }
  })
  async getStakingRewards(
    @Param('address') address: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const result = await this.stakingService.getStakingRewards(address, network);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo recompensas de staking',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('validator/:address')
  @ApiOperation({ 
    summary: '🎯 Obtener rendimiento detallado de un validador',
    description: 'Obtiene información detallada sobre el rendimiento de un validador específico incluyendo uptime, comisiones, exposición y estadísticas de validación.'
  })
  @ApiParam({ 
    name: 'address', 
    description: 'Dirección del validador',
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
    description: '✅ Rendimiento del validador obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            address: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            performance: {
              type: 'object',
              properties: {
                uptime: { type: 'number', example: 99.5 },
                commission: { type: 'string', example: '1000000000' },
                totalStake: { type: 'string', example: '1000000000000000' },
                ownStake: { type: 'string', example: '1000000000000000' },
                nominatorsCount: { type: 'number', example: 5 },
                eraPoints: { type: 'number', example: 1000 }
              }
            },
            identity: { type: 'object', example: null }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 500, 
    description: '❌ Error obteniendo rendimiento del validador',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 500 },
        message: { type: 'string', example: 'Error obteniendo rendimiento del validador' },
        error: { type: 'string', example: 'Validator not found' }
      }
    }
  })
  async getValidatorPerformance(
    @Param('address') address: string,
    @Query('network') network: string = 'testnet',
  ) {
    try {
      const result = await this.stakingService.getValidatorPerformance(address, network);
      
      return {
        success: true,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error obteniendo rendimiento del validador',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('bond')
  @ApiOperation({ 
    summary: '🔗 Realizar bond (stake) de tokens',
    description: 'Realiza un bond de tokens para participar en el staking. Los tokens quedan bloqueados y pueden generar recompensas.'
  })
  @ApiBody({ 
    type: BondDto,
    schema: {
      type: 'object',
      properties: {
        account: { 
          type: 'string', 
          example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
          description: 'Dirección de la cuenta que realiza el bond' 
        },
        amount: { 
          type: 'string', 
          example: '1000000000000000',
          description: 'Cantidad de tokens a hacer bond' 
        },
        controller: { 
          type: 'string', 
          example: '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty',
          description: 'Dirección del controlador (opcional)' 
        },
        mnemonic: { 
          type: 'string', 
          example: 'bright shove bus avoid act zero bag female leisure easily festival manage',
          description: 'Mnemonic de la cuenta para firmar' 
        },
        network: { 
          type: 'string', 
          example: 'testnet',
          description: 'Red a usar',
          enum: ['testnet', 'mainnet', 'kusama']
        }
      },
      required: ['account', 'amount', 'mnemonic']
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: '✅ Bond realizado exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Bond realizado exitosamente' },
        data: {
          type: 'object',
          properties: {
            hash: { type: 'string', example: '0x1234567890abcdef...' },
            account: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            amount: { type: 'string', example: '1000000000000000' },
            network: { type: 'string', example: 'testnet' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: '❌ Error realizando bond',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Error realizando bond' },
        error: { type: 'string', example: 'Insufficient balance' }
      }
    }
  })
  async bond(@Body() bondDto: BondDto) {
    try {
      const result = await this.stakingService.bond(bondDto);
      
      return {
        success: true,
        message: 'Bond realizado exitosamente',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error realizando bond',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('unbond')
  @ApiOperation({ 
    summary: '🔓 Realizar unbond (unstake) de tokens',
    description: 'Realiza un unbond de tokens previamente staked. Los tokens quedan en período de unbonding antes de estar disponibles.'
  })
  @ApiBody({ 
    type: UnbondDto,
    schema: {
      type: 'object',
      properties: {
        account: { 
          type: 'string', 
          example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
          description: 'Dirección de la cuenta que realiza el unbond' 
        },
        amount: { 
          type: 'string', 
          example: '1000000000000000',
          description: 'Cantidad de tokens a hacer unbond' 
        },
        mnemonic: { 
          type: 'string', 
          example: 'bright shove bus avoid act zero bag female leisure easily festival manage',
          description: 'Mnemonic de la cuenta para firmar' 
        },
        network: { 
          type: 'string', 
          example: 'testnet',
          description: 'Red a usar',
          enum: ['testnet', 'mainnet', 'kusama']
        }
      },
      required: ['account', 'amount', 'mnemonic']
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: '✅ Unbond realizado exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Unbond realizado exitosamente' },
        data: {
          type: 'object',
          properties: {
            hash: { type: 'string', example: '0x1234567890abcdef...' },
            account: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            amount: { type: 'string', example: '1000000000000000' },
            network: { type: 'string', example: 'testnet' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: '❌ Error realizando unbond',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Error realizando unbond' },
        error: { type: 'string', example: 'Insufficient bonded amount' }
      }
    }
  })
  async unbond(@Body() unbondDto: UnbondDto) {
    try {
      const result = await this.stakingService.unbond(unbondDto);
      
      return {
        success: true,
        message: 'Unbond realizado exitosamente',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error realizando unbond',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('nominate')
  @ApiOperation({ 
    summary: '🎯 Nombrar validadores para staking',
    description: 'Nomina validadores específicos para recibir stake. Los validadores nominados pueden generar recompensas para el nominador.'
  })
  @ApiBody({ 
    type: NominateDto,
    schema: {
      type: 'object',
      properties: {
        account: { 
          type: 'string', 
          example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
          description: 'Dirección de la cuenta que realiza la nominación' 
        },
        validators: { 
          type: 'array', 
          items: { type: 'string' },
          example: ['5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY', '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty'],
          description: 'Lista de direcciones de validadores a nominar' 
        },
        mnemonic: { 
          type: 'string', 
          example: 'bright shove bus avoid act zero bag female leisure easily festival manage',
          description: 'Mnemonic de la cuenta para firmar' 
        },
        network: { 
          type: 'string', 
          example: 'testnet',
          description: 'Red a usar',
          enum: ['testnet', 'mainnet', 'kusama']
        }
      },
      required: ['account', 'validators', 'mnemonic']
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: '✅ Nominación realizada exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        message: { type: 'string', example: 'Nominación realizada exitosamente' },
        data: {
          type: 'object',
          properties: {
            hash: { type: 'string', example: '0x1234567890abcdef...' },
            account: { type: 'string', example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY' },
            validators: {
              type: 'array',
              items: { type: 'string' },
              example: ['5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY', '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty']
            },
            network: { type: 'string', example: 'testnet' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: '❌ Error realizando nominación',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 400 },
        message: { type: 'string', example: 'Error realizando nominación' },
        error: { type: 'string', example: 'Invalid validator addresses' }
      }
    }
  })
  async nominate(@Body() nominateDto: NominateDto) {
    try {
      const result = await this.stakingService.nominate(nominateDto);
      
      return {
        success: true,
        message: 'Nominación realizada exitosamente',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: 'Error realizando nominación',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
