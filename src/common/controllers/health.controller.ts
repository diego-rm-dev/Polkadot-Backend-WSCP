import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ErrorHandlerService } from '../services/error-handler.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly errorHandler: ErrorHandlerService) {}

  @Get('status')
  @ApiOperation({
    summary: '🏥 Estado general del sistema',
    description: 'Obtiene el estado de salud del sistema incluyendo circuit breakers y métricas de error.',
  })
  @ApiResponse({
    status: 200,
    description: '✅ Estado del sistema obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'healthy' },
            timestamp: { type: 'string', example: '2025-09-12T22:30:00.000Z' },
            circuitBreakers: {
              type: 'object',
              additionalProperties: {
                type: 'object',
                properties: {
                  state: { type: 'string', example: 'CLOSED' },
                  failureCount: { type: 'number', example: 0 },
                  successCount: { type: 'number', example: 150 },
                  lastFailureTime: { type: 'string', example: '2025-09-12T20:00:00.000Z' },
                },
              },
            },
            uptime: { type: 'number', example: 3600000 },
          },
        },
      },
    },
  })
  getHealthStatus() {
    const circuitBreakers = this.errorHandler.getAllCircuitBreakerStatuses();
    const overallStatus = Object.values(circuitBreakers).every(
      (cb: any) => cb.state === 'CLOSED'
    ) ? 'healthy' : 'degraded';

    return {
      success: true,
      data: {
        status: overallStatus,
        timestamp: new Date().toISOString(),
        circuitBreakers,
        uptime: process.uptime() * 1000, // Convert to milliseconds
      },
    };
  }

  @Get('circuit-breakers')
  @ApiOperation({
    summary: '🔌 Estado de circuit breakers',
    description: 'Obtiene el estado detallado de todos los circuit breakers del sistema.',
  })
  @ApiResponse({
    status: 200,
    description: '✅ Estado de circuit breakers obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          additionalProperties: {
            type: 'object',
            properties: {
              state: { type: 'string', example: 'CLOSED', enum: ['CLOSED', 'OPEN', 'HALF_OPEN'] },
              failureCount: { type: 'number', example: 0 },
              successCount: { type: 'number', example: 150 },
              lastFailureTime: { type: 'string', example: '2025-09-12T20:00:00.000Z' },
            },
          },
        },
      },
    },
  })
  getCircuitBreakerStatus() {
    return {
      success: true,
      data: this.errorHandler.getAllCircuitBreakerStatuses(),
    };
  }
}
