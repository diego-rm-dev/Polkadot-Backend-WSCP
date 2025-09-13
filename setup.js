#!/usr/bin/env node

/**
 * Script de configuración automática para el backend de Polkadot
 * Este script ayuda a configurar el entorno de desarrollo
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Configurando backend de Polkadot...\n');

// Función para verificar si un comando existe
function commandExists(command) {
  try {
    execSync(`which ${command}`, { stdio: 'ignore' });
    return true;
  } catch (error) {
    return false;
  }
}

// Función para verificar la versión de Node.js
function checkNodeVersion() {
  const nodeVersion = process.version;
  const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
  
  console.log(`📦 Node.js versión: ${nodeVersion}`);
  
  if (majorVersion < 18) {
    console.log('❌ Se requiere Node.js versión 18 o superior');
    console.log('💡 Descarga la última versión desde: https://nodejs.org/');
    process.exit(1);
  } else {
    console.log('✅ Versión de Node.js compatible\n');
  }
}

// Función para instalar dependencias
function installDependencies() {
  console.log('📥 Instalando dependencias...');
  
  try {
    if (fs.existsSync('package-lock.json')) {
      execSync('npm install', { stdio: 'inherit' });
    } else if (fs.existsSync('yarn.lock')) {
      execSync('yarn install', { stdio: 'inherit' });
    } else if (fs.existsSync('pnpm-lock.yaml')) {
      execSync('pnpm install', { stdio: 'inherit' });
    } else {
      execSync('npm install', { stdio: 'inherit' });
    }
    console.log('✅ Dependencias instaladas correctamente\n');
  } catch (error) {
    console.log('❌ Error instalando dependencias:', error.message);
    process.exit(1);
  }
}

// Función para crear archivo .env
function createEnvFile() {
  console.log('⚙️  Configurando archivo de entorno...');
  
  const envPath = '.env';
  const envExamplePath = 'env.example';
  
  if (fs.existsSync(envPath)) {
    console.log('📄 Archivo .env ya existe, saltando...\n');
    return;
  }
  
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ Archivo .env creado desde env.example\n');
  } else {
    // Crear archivo .env básico
    const envContent = `# Configuración de la aplicación
NODE_ENV=development
PORT=3001
API_PREFIX=api/v1

# Configuración de Polkadot
POLKADOT_WS_URL=wss://rpc.polkadot.io
POLKADOT_TESTNET_WS_URL=wss://westend-rpc.polkadot.io
POLKADOT_KUSAMA_WS_URL=wss://kusama-rpc.polkadot.io

# Configuración JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h

# Configuración de seguridad
BCRYPT_ROUNDS=12
RATE_LIMIT_TTL=60
RATE_LIMIT_LIMIT=100

# Configuración de CORS
CORS_ORIGIN=http://localhost:3000

# Configuración de Swagger
SWAGGER_TITLE=Polkadot Backend API
SWAGGER_DESCRIPTION=API completa para interactuar con Polkadot SDK
SWAGGER_VERSION=1.0.0
SWAGGER_PATH=api/docs
`;
    
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Archivo .env creado con configuración básica\n');
  }
}

// Función para verificar servicios opcionales
function checkOptionalServices() {
  console.log('🔍 Verificando servicios opcionales...');
  
  // Verificar PostgreSQL
  if (commandExists('psql')) {
    console.log('✅ PostgreSQL detectado');
  } else {
    console.log('⚠️  PostgreSQL no detectado (opcional)');
    console.log('💡 Para usar base de datos: https://www.postgresql.org/download/');
  }
  
  // Verificar Redis
  if (commandExists('redis-cli')) {
    console.log('✅ Redis detectado');
  } else {
    console.log('⚠️  Redis no detectado (opcional)');
    console.log('💡 Para usar caché: https://redis.io/download');
  }
  
  console.log('');
}

// Función para compilar la aplicación
function buildApplication() {
  console.log('🔨 Compilando aplicación...');
  
  try {
    execSync('npm run build', { stdio: 'inherit' });
    console.log('✅ Aplicación compilada correctamente\n');
  } catch (error) {
    console.log('❌ Error compilando la aplicación:', error.message);
    console.log('💡 Ejecuta manualmente: npm run build\n');
  }
}

// Función para mostrar información final
function showFinalInfo() {
  console.log('🎉 ¡Configuración completada!');
  console.log('='.repeat(50));
  console.log('');
  console.log('📋 Próximos pasos:');
  console.log('');
  console.log('1. 🚀 Iniciar la aplicación:');
  console.log('   npm run start:dev');
  console.log('');
  console.log('2. 📚 Ver documentación:');
  console.log('   http://localhost:3001/api/docs');
  console.log('');
  console.log('3. 🧪 Ejecutar pruebas:');
  console.log('   node test-standalone-final.js');
  console.log('');
  console.log('4. 🔐 Credenciales por defecto:');
  console.log('   Usuario: admin');
  console.log('   Contraseña: admin123');
  console.log('');
  console.log('5. 🌐 Redes disponibles:');
  console.log('   - Polkadot Mainnet');
  console.log('   - Kusama');
  console.log('   - Westend Testnet');
  console.log('');
  console.log('📖 Para más información, consulta el README.md');
  console.log('');
}

// Función principal
function main() {
  try {
    checkNodeVersion();
    installDependencies();
    createEnvFile();
    checkOptionalServices();
    buildApplication();
    showFinalInfo();
  } catch (error) {
    console.log('❌ Error durante la configuración:', error.message);
    process.exit(1);
  }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  main();
}

module.exports = { main };
