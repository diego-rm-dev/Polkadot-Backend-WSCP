import { Controller, Post, Get, Body, UseGuards, Request, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService, LoginDto, RegisterDto } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ 
    summary: '🔐 Iniciar sesión',
    description: 'Autentica un usuario y devuelve un token JWT para acceder a los endpoints protegidos de la API de Polkadot testnets.'
  })
  @ApiBody({ 
    schema: { 
      type: 'object', 
      properties: { 
        username: { 
          type: 'string', 
          example: 'admin',
          description: 'Nombre de usuario'
        }, 
        password: { 
          type: 'string', 
          example: 'admin123',
          description: 'Contraseña del usuario'
        } 
      },
      required: ['username', 'password']
    } 
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Inicio de sesión exitoso',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            access_token: { 
              type: 'string', 
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
              description: 'Token JWT para autenticación'
            },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string', example: '1' },
                username: { type: 'string', example: 'admin' },
                role: { type: 'string', example: 'admin' }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 401, 
    description: '❌ Credenciales inválidas',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Credenciales inválidas' },
        error: { type: 'string', example: 'Unauthorized' }
      }
    }
  })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('register')
  @ApiOperation({ summary: 'Registrar nuevo usuario' })
  @ApiBody({ schema: { type: 'object', properties: { username: { type: 'string' }, password: { type: 'string' }, role: { type: 'string' } } } })
  @ApiResponse({ status: 201, description: 'Usuario registrado exitosamente' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ 
    summary: '👤 Obtener perfil del usuario autenticado',
    description: 'Obtiene la información del perfil del usuario autenticado. Requiere token JWT válido en el header Authorization.'
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Perfil obtenido exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '1' },
            username: { type: 'string', example: 'admin' },
            role: { type: 'string', example: 'admin' },
            createdAt: { type: 'string', example: '2025-09-12T21:40:06.412Z' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 401, 
    description: '❌ Token no proporcionado o inválido',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Token no proporcionado' },
        error: { type: 'string', example: 'Unauthorized' }
      }
    }
  })
  async getProfile(@Request() req) {
    return this.authService.getProfile(req.user.sub);
  }

  @Get('users')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ 
    summary: '👥 Obtener lista de usuarios (solo admin)',
    description: 'Obtiene la lista completa de usuarios registrados. Solo usuarios con rol admin pueden acceder a este endpoint. Requiere token JWT válido.'
  })
  @ApiResponse({ 
    status: 200, 
    description: '✅ Lista de usuarios obtenida exitosamente',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: true },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', example: '1' },
              username: { type: 'string', example: 'admin' },
              role: { type: 'string', example: 'admin' },
              createdAt: { type: 'string', example: '2025-09-12T21:40:06.412Z' }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 401, 
    description: '❌ Token no proporcionado o sin permisos de admin',
    schema: {
      type: 'object',
      properties: {
        success: { type: 'boolean', example: false },
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Solo los administradores pueden ver todos los usuarios' },
        error: { type: 'string', example: 'Unauthorized' }
      }
    }
  })
  async getAllUsers(@Request() req) {
    if (req.user.role !== 'admin') {
      throw new UnauthorizedException('Solo los administradores pueden ver todos los usuarios');
    }
    return this.authService.getAllUsers();
  }
}
