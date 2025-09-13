import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { apiReference } from '@scalar/nestjs-api-reference';
import helmet from 'helmet';
import compression from 'compression';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { CustomValidationPipe } from './common/pipes/validation.pipe';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Configuración de seguridad con CSP personalizado para Scalar
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'", "wss:", "https:"],
        fontSrc: ["'self'", "https://cdn.jsdelivr.net"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
  }));
  app.use(compression());

  // Configuración de CORS
  app.enableCors({
    origin: configService.get('CORS_ORIGIN', 'http://localhost:3000'),
    credentials: true,
  });

  // Configuración de validación global
  app.useGlobalPipes(new CustomValidationPipe());

  // Configuración de filtros globales
  app.useGlobalFilters(new HttpExceptionFilter());

  // Configuración de interceptores globales
  app.useGlobalInterceptors(new ResponseInterceptor());

  // Configuración del prefijo global
  const apiPrefix = configService.get('API_PREFIX', 'api/v1');
  app.setGlobalPrefix(apiPrefix);

  // Configuración de Swagger mejorada para testnets
  const swaggerConfig = new DocumentBuilder()
    .setTitle('🚀 Polkadot Testnet API')
    .setDescription(`
# 🌐 API Completa para Polkadot Testnets

Esta API proporciona acceso completo a las funcionalidades de **Polkadot**, **Kusama** y **Westend** testnets.

## 🔗 Redes Soportadas
- **Westend Testnet** (wss://westend-rpc.polkadot.io) - Red de pruebas principal
- **Polkadot Mainnet** (wss://rpc.polkadot.io) - Red principal de producción
- **Kusama** (wss://kusama-rpc.polkadot.io) - Red de canary

## 🎯 Funcionalidades Principales
- ✅ **Autenticación JWT** completa
- ✅ **Gestión de cuentas** (crear, importar, validar)
- ✅ **Consultas de balance** en tiempo real
- ✅ **Transacciones** y estimación de comisiones
- ✅ **Información de bloques** y blockchain
- ✅ **Operaciones de staking** y validadores
- ✅ **Datos en tiempo real** verificados en blockchain

## 🔐 Autenticación
Usa el endpoint \`/auth/login\` para obtener un token JWT:
- **Usuario**: \`admin\`
- **Contraseña**: \`admin123\`

## 📊 Ejemplos de Uso
Todos los endpoints incluyen ejemplos reales de testnets y respuestas verificadas en exploradores blockchain.
    `)
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Ingresa tu token JWT obtenido del endpoint /auth/login',
        in: 'header',
      },
      'JWT-auth'
    )
    .addTag('auth', '🔐 Autenticación y autorización')
    .addTag('polkadot', '🌐 Operaciones de Polkadot (Testnets)')
    .addTag('accounts', '👤 Gestión de cuentas')
    .addTag('transactions', '💸 Gestión de transacciones')
    .addTag('blocks', '📦 Información de bloques')
    .addTag('staking', '🏆 Operaciones de staking')
    .addServer('http://localhost:3001', 'Servidor de desarrollo')
    .addServer('https://api.polkadot-testnet.com', 'Servidor de producción')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  
  // Configuración de Swagger tradicional
  const swaggerPath = configService.get('SWAGGER_PATH', 'api/docs');
  SwaggerModule.setup(swaggerPath, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  // Configuración de Scalar (documentación moderna)
  app.use(
    '/reference',
    apiReference({
      content: document,
      theme: 'purple',
      layout: 'modern',
      showSidebar: true,
      hideDownloadButton: false,
      hideTryItPanel: false,
      metaData: {
        title: 'Polkadot Testnet API Documentation',
        description: 'Documentación completa de la API de Polkadot para testnets',
        og: {
          title: 'Polkadot Testnet API',
          description: 'API completa para interactuar con Polkadot, Kusama y Westend',
          image: 'https://polkadot.network/img/polkadot-logo.svg',
        },
      },
      configuration: {
        theme: 'purple',
        layout: 'modern',
        showSidebar: true,
        hideDownloadButton: false,
        hideTryItPanel: false,
        searchHotKey: 'k',
        defaultHttpClient: 'fetch',
        authentication: {
          preferredSecurityScheme: 'JWT-auth',
          apiKey: {
            token: {
              name: 'Authorization',
              description: 'Token JWT obtenido del endpoint /auth/login',
              placeholder: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
          },
        },
      },
    })
  );

  // Favicon personalizado para evitar error 404
  app.use('/favicon.ico', (req, res) => {
    res.status(200).send('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🚀</text></svg>');
  });

  const port = configService.get('PORT', 3001);
  await app.listen(port);
  
  console.log(`🚀 Aplicación ejecutándose en: http://localhost:${port}`);
  console.log(`📚 Documentación Swagger: http://localhost:${port}/${swaggerPath}`);
  console.log(`✨ Documentación Scalar: http://localhost:${port}/reference`);
}

bootstrap();
