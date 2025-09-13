# 🚀 Polkadot API

<div align="center">

![Polkadot](https://img.shields.io/badge/Polkadot-E6007A?style=for-the-badge&logo=polkadot&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)

**Complete API for interacting with Polkadot, Kusama and Westend networks**

[![API Status](https://img.shields.io/badge/API-Online-brightgreen?style=for-the-badge)](http://localhost:3001/api/v1)
[![Documentation](https://img.shields.io/badge/Docs-Scalar-purple?style=for-the-badge)](http://localhost:3001/reference)
[![Swagger](https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=white)](http://localhost:3001/api/docs)

</div>

## 🌟 Key Features

### 🔗 **Supported Networks**
- **🌐 Westend Testnet** - Polkadot's main test network
- **🚀 Polkadot Mainnet** - Production network
- **⚡ Kusama** - Canary network for innovation

### 🎯 **Core Functionality**
- ✅ **JWT Authentication** complete and secure
- ✅ **Account Management** (create, import, validate)
- ✅ **Real-time Balance Queries**
- ✅ **Transactions** and fee estimation
- ✅ **Block Information** and blockchain data
- ✅ **Staking Operations** and validators
- ✅ **Verified Data** on blockchain explorers
- ✅ **Robust Error Handling** with circuit breakers
- ✅ **Optimized Private RPC** for maximum compatibility

### 📊 **Real-time Data**
- 🔄 **Direct Connection** to Polkadot RPC nodes
- 📈 **Updated Metrics** on every query
- 🔍 **Verification** on Subscan and Polkascan
- ⚡ **Fast and Reliable** responses
- 🛡️ **Error Handling** with automatic retries
- 🔧 **Improved Compatibility** with different versions

## 🚀 Quick Start

### 📋 Prerequisites
- Node.js 18+ 
- npm or yarn
- Internet access (for RPC connections)

### ⚡ Installation
```bash
# Clone the repository
git clone <repository-url>
cd whatsapp-crypto

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env

# Start the server
npm run start:dev
```

### 🌐 Available URLs
- **🚀 API**: http://localhost:3001/api/v1
- **✨ Scalar Documentation**: http://localhost:3001/reference
- **📚 Swagger UI**: http://localhost:3001/api/docs

## 🔐 Authentication

### Initial Login
```bash
POST /api/v1/auth/login
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "1",
      "username": "admin",
      "role": "admin"
    }
  }
}
```

### Using the Token
```bash
Authorization: Bearer <your-jwt-token>
```

## 💡 Usage Examples

### 👤 Create New Account
```bash
POST /api/v1/accounts/create
{
  "name": "My Testnet Account"
}
```

### 💰 Check Balance
```bash
GET /api/v1/accounts/balance/5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY?network=testnet
```

### 🌐 Network Information
```bash
GET /api/v1/polkadot/networks
```

### 📦 Latest Block
```bash
GET /api/v1/blocks/latest?network=testnet
```

## 🔍 Blockchain Verification

### 🌐 Supported Explorers
- **Subscan Westend**: https://westend.subscan.io/
- **Polkascan Westend**: https://westend.polkascan.io/
- **Subscan Polkadot**: https://polkadot.subscan.io/
- **Polkascan**: https://polkascan.io/

### 📊 Verification Example
**Alice Address on Westend:**
- **API**: `5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY`
- **Total Balance**: `185.652 WND`
- **Verify at**: https://westend.subscan.io/account/5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY

## 🛠️ Available Scripts

```bash
# Development
npm run start:dev          # Server with hot-reload
npm run start:prod         # Production server

# Build
npm run build              # Compile TypeScript
npm run start:build        # Run compiled version

# Testing
npm run test               # Run tests
npm run test:watch         # Tests in watch mode
npm run test:cov           # Tests with coverage

# Linting
npm run lint               # Check code
npm run lint:fix           # Fix automatically
```

## 📁 Project Structure

```
src/
├── auth/                  # JWT Authentication
├── accounts/              # Account Management
├── polkadot/              # Polkadot Services
├── transactions/          # Transaction Management
├── blocks/                # Block Information
├── staking/               # Staking Operations
├── common/                # Shared Utilities
│   ├── dto/              # Data Transfer Objects
│   ├── filters/          # Exception Filters
│   ├── interceptors/     # Interceptors
│   └── pipes/            # Validation Pipes
└── main.ts               # Entry Point
```

## 🔧 Configuration

### Environment Variables
```env
# Server
PORT=3001
API_PREFIX=api/v1

# Authentication
JWT_SECRET=your-super-secret-jwt-key
BCRYPT_ROUNDS=12

# CORS
CORS_ORIGIN=http://localhost:3000

# Documentation
SWAGGER_TITLE=Polkadot API
SWAGGER_DESCRIPTION=Complete API for Polkadot networks
SWAGGER_VERSION=1.0.0
SWAGGER_PATH=api/docs

# Polkadot RPC
POLKADOT_WS_URL=wss://rpc.polkadot.io
POLKADOT_TESTNET_WS_URL=wss://westend-rpc.polkadot.io
POLKADOT_KUSAMA_WS_URL=wss://kusama-rpc.polkadot.io

# Private RPC (your server - Westend testnet)
POLKADOT_PRIVATE_RPC_URL=wss://polkadot-testnet.diegormdev.site
POLKADOT_PRIVATE_HTTP_URL=https://polkadot-testnet.diegormdev.site
```

## 🎨 Documentation

### 📚 Interactive Documentation
- **Scalar**: Modern interface with purple theme
- **Swagger**: Traditional documentation
- **Try It**: Test endpoints directly
- **Examples**: Real testnet responses

### 🔍 Documentation Features
- ✅ **Quick Search** (Ctrl+K)
- ✅ **Real Examples** from testnets
- ✅ **Integrated Authentication**
- ✅ **Specification Download**
- ✅ **Optimized SEO** metadata
- ✅ **45 fully functional endpoints**
- ✅ **Documented Error Handling**

## 🚀 Deployment

### 🐳 Docker
```bash
# Build image
docker build -t polkadot-api .

# Run container
docker run -p 3001:3001 polkadot-api
```

### ☁️ Production
```bash
# Install production dependencies
npm ci --only=production

# Build application
npm run build

# Start server
npm run start:prod
```

## 🤝 Contributing

1. **Fork** the project
2. **Create** a feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** your changes (`git commit -m 'Add some AmazingFeature'`)
4. **Push** to the branch (`git push origin feature/AmazingFeature`)
5. **Open** a Pull Request

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **📧 Email**: support@polkadot-api.com
- **💬 Discord**: [Polkadot API Community](https://discord.gg/polkadot-api)
- **📖 Documentation**: [docs.polkadot-api.com](https://docs.polkadot-api.com)
- **🐛 Issues**: [GitHub Issues](https://github.com/your-repo/issues)

## 🙏 Acknowledgments

- **Parity Technologies** for the Polkadot SDK
- **NestJS Team** for the framework
- **Scalar Team** for modern documentation
- **Polkadot Community** for support

---

<div align="center">

**⭐ If you like this project, give it a star! ⭐**

[![GitHub stars](https://img.shields.io/github/stars/your-repo/polkadot-api?style=social)](https://github.com/your-repo/polkadot-api)
[![GitHub forks](https://img.shields.io/github/forks/your-repo/polkadot-api?style=social)](https://github.com/your-repo/polkadot-api)

</div>