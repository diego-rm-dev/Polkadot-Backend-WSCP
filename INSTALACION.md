# 🚀 Guía de Instalación - Backend Polkadot

## ⚡ Instalación Rápida

### 1. Ejecutar Script de Configuración Automática

```bash
# Hacer el script ejecutable (Linux/macOS)
chmod +x setup.js

# Ejecutar configuración automática
node setup.js
```

### 2. Iniciar la Aplicación

```bash
# Modo desarrollo
npm run start:dev

# Modo producción
npm run build
npm run start:prod
```

### 3. Verificar Funcionamiento

```bash
# Ejecutar pruebas
node test-standalone-final.js
```

## 📋 Instalación Manual

### Requisitos Previos

- **Node.js 18+**: [Descargar aquí](https://nodejs.org/)
- **npm/yarn/pnpm**: Gestor de paquetes

### Pasos de Instalación

1. **Instalar dependencias**:
```bash
npm install
```

2. **Configurar variables de entorno**:
```bash
cp env.example .env
# Editar .env con tus configuraciones
```

3. **Compilar la aplicación**:
```bash
npm run build
```

4. **Iniciar la aplicación**:
```bash
npm run start:dev
```

## 🔧 Configuración de Servicios Opcionales

### PostgreSQL (Opcional)

```bash
# Ubuntu/Debian
sudo apt-get install postgresql postgresql-contrib

# macOS
brew install postgresql

# Windows
# Descargar desde https://www.postgresql.org/download/windows/

# Crear base de datos
sudo -u postgres createdb polkadot_backend
```

### Redis (Opcional)

```bash
# Ubuntu/Debian
sudo apt-get install redis-server

# macOS
brew install redis

# Windows
# Descargar desde https://github.com/microsoftarchive/redis/releases
```

### Docker (Alternativa)

```bash
# Usar Docker Compose para todos los servicios
docker-compose up -d
```

## 🌐 Acceso a la Aplicación

Una vez iniciada, la aplicación estará disponible en:

- **API**: http://localhost:3001/api/v1
- **Documentación Swagger**: http://localhost:3001/api/docs
- **Health Check**: http://localhost:3001/api/v1/health

## 🔑 Credenciales por Defecto

- **Usuario**: `admin`
- **Contraseña**: `admin123`
- **Rol**: `admin`

## 🧪 Pruebas

### Pruebas Automáticas

```bash
# Ejecutar todas las pruebas
npm run test

# Pruebas con cobertura
npm run test:cov

# Pruebas e2e
npm run test:e2e
```

### Pruebas Manuales

```bash
# Script de pruebas standalone
node test-standalone-final.js
```

## 🚨 Solución de Problemas

### Error: "Cannot find module"

```bash
# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
```

### Error: "Port 3001 already in use"

```bash
# Cambiar puerto en .env
PORT=3002
```

### Error: "Database connection failed"

```bash
# Verificar que PostgreSQL esté ejecutándose
sudo systemctl status postgresql

# O usar sin base de datos (modo standalone)
# La aplicación funciona sin base de datos
```

### Error: "Polkadot connection failed"

```bash
# Verificar conectividad a internet
ping rpc.polkadot.io

# Probar con red de testnet
# La aplicación se conecta automáticamente a múltiples redes
```

## 📊 Verificación de Funcionamiento

### 1. Verificar Conexiones

```bash
curl http://localhost:3001/api/v1/polkadot/networks
```

### 2. Verificar Autenticación

```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### 3. Verificar Endpoints

```bash
# Balance de cuenta
curl http://localhost:3001/api/v1/accounts/balance/5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY?network=testnet

# Último bloque
curl http://localhost:3001/api/v1/blocks/latest?network=testnet

# Validadores
curl http://localhost:3001/api/v1/staking/validators/testnet
```

## 🔄 Actualización

```bash
# Actualizar dependencias
npm update

# Recompilar
npm run build

# Reiniciar aplicación
npm run start:prod
```

## 📞 Soporte

Si encuentras problemas:

1. **Revisa los logs** de la aplicación
2. **Verifica las variables de entorno** en `.env`
3. **Ejecuta las pruebas** para identificar problemas
4. **Consulta la documentación** en `/api/docs`

## 🎯 Próximos Pasos

1. **Configurar HTTPS** para producción
2. **Configurar base de datos** para persistencia
3. **Implementar logging** avanzado
4. **Configurar monitoreo** y alertas
5. **Implementar backup** de datos
