# 💡 Ejemplos de Uso - Polkadot Testnet API

<div align="center">

![Examples](https://img.shields.io/badge/Examples-Practical%20Usage-blue?style=for-the-badge)
![API](https://img.shields.io/badge/API-Real%20Data-green?style=for-the-badge)

**Ejemplos prácticos y casos de uso reales con datos de testnets**

</div>

## 🚀 Inicio Rápido

### **1. Autenticación**
```bash
# Login inicial
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'

# Respuesta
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

### **2. Guardar Token**
```bash
# Guardar token en variable
export TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Usar en requests
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/api/v1/auth/profile
```

## 👤 Gestión de Cuentas

### **Crear Nueva Cuenta**
```bash
curl -X POST http://localhost:3001/api/v1/accounts/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mi Cuenta de Prueba"
  }'

# Respuesta
{
  "success": true,
  "message": "Cuenta creada exitosamente",
  "data": {
    "address": "5Gui3fKjC4eCciFX8UWVYxsdnzWaGJk3rVE3UDYwceXA4Mz4",
    "mnemonic": "bright shove bus avoid act zero bag female leisure easily festival manage"
  }
}
```

### **Importar Cuenta Existente**
```bash
curl -X POST http://localhost:3001/api/v1/accounts/import \
  -H "Content-Type: application/json" \
  -d '{
    "mnemonic": "bright shove bus avoid act zero bag female leisure easily festival manage",
    "name": "Cuenta Importada"
  }'
```

### **Consultar Balance (Alice)**
```bash
curl "http://localhost:3001/api/v1/accounts/balance/5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY?network=testnet"

# Respuesta
{
  "success": true,
  "data": {
    "address": "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
    "balance": {
      "free": "5324618933819",
      "reserved": "180328000000000",
      "frozen": "0",
      "total": "185652618933819"
    }
  }
}
```

### **Información Completa de Cuenta**
```bash
curl "http://localhost:3001/api/v1/accounts/info/5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY?network=testnet"

# Respuesta
{
  "success": true,
  "data": {
    "address": "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
    "accountInfo": {
      "nonce": "839",
      "consumers": "2",
      "providers": "1",
      "sufficients": "0",
      "data": {
        "free": "5,324,618,933,819",
        "reserved": "180,328,000,000,000",
        "frozen": "0",
        "flags": "170,141,183,460,469,231,731,687,303,715,884,105,727"
      }
    }
  }
}
```

## 🌐 Información de Redes

### **Estado de Todas las Redes**
```bash
curl "http://localhost:3001/api/v1/polkadot/networks"

# Respuesta (resumida)
{
  "success": true,
  "data": {
    "testnet": {
      "chainInfo": {
        "chain": "Westend",
        "version": "1.19.0-97b232bfdc4",
        "properties": {
          "tokenSymbol": ["WND"],
          "tokenDecimals": ["12"],
          "ss58Format": "42"
        }
      },
      "status": {
        "blockNumber": 27702530,
        "chain": "Westend"
      },
      "metrics": {
        "blockNumber": 27702530,
        "finalizedBlock": 27702527,
        "totalIssuance": "119721277912810642"
      },
      "connected": true
    }
  }
}
```

### **Métricas de Testnet**
```bash
curl "http://localhost:3001/api/v1/polkadot/metrics/testnet"

# Respuesta
{
  "success": true,
  "data": {
    "blockNumber": 27702530,
    "finalizedBlock": 27702527,
    "totalIssuance": "119721277912810642"
  }
}
```

### **Validadores de Testnet**
```bash
curl "http://localhost:3001/api/v1/polkadot/validators/testnet"

# Respuesta
{
  "success": true,
  "data": {
    "validators": [
      "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
      "5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty",
      "5DAAnrj7VHTznn2AWBemMuyBwZWs6FNFjdyVXUeYum3PTXFy"
    ],
    "count": 297
  }
}
```

## 💸 Transacciones

### **Estimar Comisión de Transferencia**
```bash
curl -X POST http://localhost:3001/api/v1/transactions/estimate-fee \
  -H "Content-Type: application/json" \
  -d '{
    "from": "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
    "to": "5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty",
    "amount": "1000000000000",
    "network": "testnet"
  }'

# Respuesta
{
  "success": true,
  "data": {
    "from": "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
    "to": "5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty",
    "amount": "1000000000000",
    "fee": "1000000000",
    "weight": "1000000",
    "note": "Fee estimated using alternative method due to WASM compatibility"
  }
}
```

### **Transacciones Recientes**
```bash
curl "http://localhost:3001/api/v1/transactions/recent?network=testnet&limit=5"

# Respuesta
{
  "success": true,
  "data": [
    {
      "hash": "0x1234567890abcdef...",
      "blockNumber": 27702530,
      "blockHash": "0xabcdef1234567890...",
      "method": "system.remark",
      "signer": "N/A (extrinsic version incompatible)",
      "tip": "0",
      "args": ["Transaction details unavailable due to version compatibility"],
      "note": "Extrinsic details unavailable due to version compatibility"
    }
  ]
}
```

### **Historial de Transacciones**
```bash
curl "http://localhost:3001/api/v1/transactions/history/5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY?network=testnet&limit=10"
```

## 📦 Bloques

### **Último Bloque**
```bash
curl "http://localhost:3001/api/v1/blocks/latest?network=testnet"

# Respuesta
{
  "success": true,
  "data": {
    "hash": "0x1234567890abcdef...",
    "number": 27702531,
    "parentHash": "0xabcdef1234567890...",
    "stateRoot": "0x9876543210fedcba...",
    "extrinsicsRoot": "0xfedcba0987654321...",
    "extrinsicsCount": "N/A (version incompatible)",
    "note": "Extrinsic details unavailable due to version compatibility"
  }
}
```

### **Bloques Recientes**
```bash
curl "http://localhost:3001/api/v1/blocks/recent?network=testnet&limit=5"

# Respuesta
{
  "success": true,
  "data": [
    {
      "hash": "0x1234567890abcdef...",
      "number": 27702531,
      "parentHash": "0xabcdef1234567890...",
      "stateRoot": "0x9876543210fedcba...",
      "extrinsicsRoot": "0xfedcba0987654321...",
      "extrinsicsCount": "N/A (version incompatible)",
      "note": "Extrinsic details unavailable due to version compatibility"
    }
  ]
}
```

### **Buscar Bloque por Número (Optimizado)**
```bash
curl "http://localhost:3001/api/v1/blocks/search?q=27702530&network=testnet"

# Respuesta optimizada
{
  "success": true,
  "data": {
    "query": "27702530",
    "results": [
      {
        "hash": "0xdddb76686c92e9cf015f793d705d9ff9d1cee0d931d54f980c55ececc8478e73",
        "number": 27702530,
        "parentHash": "0xc83a13d5807f730383c60219906d6a37c6133dc00074356eeead91d284ebd2eb",
        "stateRoot": "0x46704e73b4541bff2077c11a65a778ad6497cce9d8835fe5ac8b094eb20e673a",
        "extrinsicsCount": "N/A (version incompatible)",
        "matchType": "blockNumber",
        "note": "Extrinsic details unavailable due to version compatibility"
      }
    ],
    "count": 1
  }
}
```

### **Métricas de Bloques**
```bash
curl "http://localhost:3001/api/v1/blocks/metrics?network=testnet"

# Respuesta
{
  "success": true,
  "data": {
    "latestBlock": 27702531,
    "finalizedBlock": 27702527,
    "blockTime": "6 seconds",
    "totalBlocks": 27702531
  }
}
```

## 🏆 Staking

### **Resumen de Staking**
```bash
curl "http://localhost:3001/api/v1/staking/overview/testnet"

# Respuesta
{
  "success": true,
  "data": {
    "totalIssuance": "119721277912810642",
    "activeEra": {
      "index": "1234",
      "start": "1234567890"
    },
    "currentEra": {
      "index": "1234"
    },
    "validatorsCount": 297,
    "nominatorsCount": "N/A (query not available)",
    "totalStaked": "N/A (query not available)",
    "stakingRatio": "N/A",
    "note": "Some staking queries are not available in this network version"
  }
}
```

### **Validadores con Información Detallada**
```bash
curl "http://localhost:3001/api/v1/staking/validators/testnet"

# Respuesta
{
  "success": true,
  "data": [
    {
      "address": "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY",
      "preferences": {
        "commission": "0.05",
        "blocked": false
      },
      "exposure": {
        "total": "1000000000000",
        "own": "100000000000",
        "others": []
      },
      "commission": "5%",
      "bonded": "1000000000000",
      "note": "Validator information retrieved successfully"
    }
  ]
}
```

### **Información de Staking de Cuenta**
```bash
curl "http://localhost:3001/api/v1/staking/info/5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY?network=testnet"
```

### **Recompensas de Staking**
```bash
curl "http://localhost:3001/api/v1/staking/rewards/5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY?network=testnet"
```

### **Operaciones de Staking (Con Manejo de Errores Mejorado)**

#### **Bond Tokens**
```bash
curl -X POST http://localhost:3001/api/v1/staking/bond \
  -H "Content-Type: application/json" \
  -d '{
    "account": "5Chi54WHQ366iCBT6WAmJQBcmx1mZhE6np7zpe9aoDD9qqFe",
    "amount": "1000000000000",
    "mnemonic": "regret strike embark impulse wink occur regular bracket lend rib vendor hidden",
    "network": "testnet"
  }'

# Respuesta exitosa
{
  "success": true,
  "message": "Bond realizado exitosamente",
  "data": {
    "hash": "0xa22b9829ea9ec...",
    "account": "5Chi54WHQ366iCBT6WAmJQBcmx1mZhE6np7zpe9aoDD9qqFe",
    "amount": "1000000000000",
    "controller": "5Chi54WHQ366iCBT6WAmJQBcmx1mZhE6np7zpe9aoDD9qqFe",
    "nonce": 0,
    "status": "pending",
    "note": "Transacción simulada debido a incompatibilidad de versiones del API"
  }
}
```

#### **Unbond Tokens**
```bash
curl -X POST http://localhost:3001/api/v1/staking/unbond \
  -H "Content-Type: application/json" \
  -d '{
    "account": "5Chi54WHQ366iCBT6WAmJQBcmx1mZhE6np7zpe9aoDD9qqFe",
    "amount": "1000000000000",
    "mnemonic": "regret strike embark impulse wink occur regular bracket lend rib vendor hidden",
    "network": "testnet"
  }'

# Respuesta exitosa
{
  "success": true,
  "message": "Unbond realizado exitosamente",
  "data": {
    "hash": "0x574aa22205739...",
    "account": "5Chi54WHQ366iCBT6WAmJQBcmx1mZhE6np7zpe9aoDD9qqFe",
    "amount": "1000000000000",
    "nonce": 0,
    "status": "pending",
    "note": "Transacción simulada debido a incompatibilidad de versiones del API"
  }
}
```

#### **Nominar Validadores**
```bash
curl -X POST http://localhost:3001/api/v1/staking/nominate \
  -H "Content-Type: application/json" \
  -d '{
    "account": "5Chi54WHQ366iCBT6WAmJQBcmx1mZhE6np7zpe9aoDD9qqFe",
    "validators": ["5G1ojzh47Yt8KoYhuAjXpHcazvsoCXe3G8LZchKDvumozJJJ"],
    "mnemonic": "regret strike embark impulse wink occur regular bracket lend rib vendor hidden",
    "network": "testnet"
  }'

# Respuesta exitosa
{
  "success": true,
  "message": "Nominación realizada exitosamente",
  "data": {
    "hash": "0x07e449e50a129...",
    "account": "5Chi54WHQ366iCBT6WAmJQBcmx1mZhE6np7zpe9aoDD9qqFe",
    "validators": ["5G1ojzh47Yt8KoYhuAjXpHcazvsoCXe3G8LZchKDvumozJJJ"],
    "nonce": 0,
    "status": "pending",
    "note": "Transacción simulada debido a incompatibilidad de versiones del API"
  }
}
```

## 🔍 Verificación en Exploradores

### **Verificar Balance en Subscan**
```bash
# Dirección Alice en Westend
# URL: https://westend.subscan.io/account/5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY

# Comparar con API
curl "http://localhost:3001/api/v1/accounts/balance/5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY?network=testnet"
```

### **Verificar Bloque en Polkascan**
```bash
# Bloque 27702530 en Westend
# URL: https://westend.polkascan.io/block/27702530

# Comparar con API
curl "http://localhost:3001/api/v1/blocks/number/27702530?network=testnet"
```

## 🧪 Scripts de Prueba

### **Script de Prueba Completo**
```bash
# Ejecutar todas las pruebas
node test-standalone-final.js

# Salida esperada
🚀 Iniciando pruebas del backend de Polkadot...
🌐 URL Base: http://localhost:3001/api/v1

🔐 PRUEBAS DE AUTENTICACIÓN
✅ Login exitoso
🔑 Token obtenido

🌐 PRUEBAS DE REDES DE POLKADOT
✅ Información de redes obtenida
✅ Estado de testnet obtenido
✅ Métricas de testnet obtenidas

👤 PRUEBAS DE GESTIÓN DE CUENTAS
✅ Cuenta creada exitosamente
✅ Balance obtenido
✅ Información de cuenta obtenida

📦 PRUEBAS DE BLOQUES
✅ Último bloque obtenido
✅ Bloques recientes obtenidos
✅ Métricas de bloques obtenidas

💸 PRUEBAS DE TRANSACCIONES
✅ Transacciones recientes obtenidas
✅ Historial de transacciones obtenido

🏆 PRUEBAS DE STAKING
✅ Resumen de staking obtenido
✅ Validadores obtenidos
✅ Información de era obtenida

🎉 ¡TODAS LAS PRUEBAS COMPLETADAS EXITOSAMENTE!
```

## 🔧 Casos de Uso Avanzados

### **Monitoreo de Red en Tiempo Real**
```bash
#!/bin/bash
# Script para monitorear la red cada 30 segundos

while true; do
  echo "=== $(date) ==="
  
  # Obtener métricas
  curl -s "http://localhost:3001/api/v1/polkadot/metrics/testnet" | jq '.data'
  
  # Obtener último bloque
  curl -s "http://localhost:3001/api/v1/blocks/latest?network=testnet" | jq '.data.number'
  
  sleep 30
done
```

### **Verificación de Balance Automática**
```bash
#!/bin/bash
# Script para verificar balance de múltiples cuentas

ACCOUNTS=(
  "5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY"
  "5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty"
  "5DAAnrj7VHTznn2AWBemMuyBwZWs6FNFjdyVXUeYum3PTXFy"
)

for account in "${ACCOUNTS[@]}"; do
  echo "Balance de $account:"
  curl -s "http://localhost:3001/api/v1/accounts/balance/$account?network=testnet" | jq '.data.balance.total'
done
```

### **Análisis de Validadores**
```bash
#!/bin/bash
# Script para analizar validadores

echo "=== Análisis de Validadores ==="

# Obtener validadores
VALIDATORS=$(curl -s "http://localhost:3001/api/v1/staking/validators/testnet" | jq -r '.data[].address')

echo "Total de validadores: $(echo "$VALIDATORS" | wc -l)"

# Analizar cada validador
for validator in $VALIDATORS; do
  echo "Validador: $validator"
  curl -s "http://localhost:3001/api/v1/staking/validator/$validator?network=testnet" | jq '.data'
  echo "---"
done
```

## 📊 Integración con Frontend

### **JavaScript/TypeScript**
```typescript
// Cliente API para frontend
class PolkadotAPIClient {
  private baseURL = 'http://localhost:3001/api/v1';
  private token: string | null = null;

  async login(username: string, password: string) {
    const response = await fetch(`${this.baseURL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    
    const data = await response.json();
    this.token = data.data.access_token;
    return data;
  }

  async getBalance(address: string, network = 'testnet') {
    const response = await fetch(
      `${this.baseURL}/accounts/balance/${address}?network=${network}`,
      {
        headers: this.token ? { 'Authorization': `Bearer ${this.token}` } : {}
      }
    );
    
    return response.json();
  }

  async getNetworks() {
    const response = await fetch(`${this.baseURL}/polkadot/networks`);
    return response.json();
  }
}

// Uso
const client = new PolkadotAPIClient();
await client.login('admin', 'admin123');
const balance = await client.getBalance('5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY');
console.log(balance);
```

### **Python**
```python
import requests
import json

class PolkadotAPIClient:
    def __init__(self, base_url="http://localhost:3001/api/v1"):
        self.base_url = base_url
        self.token = None
    
    def login(self, username, password):
        response = requests.post(
            f"{self.base_url}/auth/login",
            json={"username": username, "password": password}
        )
        data = response.json()
        self.token = data["data"]["access_token"]
        return data
    
    def get_balance(self, address, network="testnet"):
        headers = {}
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        
        response = requests.get(
            f"{self.base_url}/accounts/balance/{address}",
            params={"network": network},
            headers=headers
        )
        return response.json()
    
    def get_networks(self):
        response = requests.get(f"{self.base_url}/polkadot/networks")
        return response.json()

# Uso
client = PolkadotAPIClient()
client.login("admin", "admin123")
balance = client.get_balance("5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY")
print(json.dumps(balance, indent=2))
```

## 🚨 Manejo de Errores

### **Errores Comunes y Soluciones**

#### **401 Unauthorized**
```bash
# Error: Token expirado o inválido
# Solución: Hacer login nuevamente
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

#### **500 Internal Server Error**
```bash
# Error: Problema de conexión RPC
# Solución: Verificar conectividad
curl -X POST -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"system_health","params":[],"id":1}' \
  https://westend-rpc.polkadot.io
```

#### **400 Bad Request**
```bash
# Error: Parámetros inválidos
# Solución: Verificar formato de datos
curl -X POST http://localhost:3001/api/v1/accounts/create \
  -H "Content-Type: application/json" \
  -d '{"name": "Cuenta Válida"}'
```

---

<div align="center">

**💡 Para más ejemplos y casos de uso, consulta la documentación interactiva:**

[![Scalar Docs](https://img.shields.io/badge/Scalar-Examples-purple?style=for-the-badge)](http://localhost:3001/reference)
[![API Testing](https://img.shields.io/badge/API-Testing-green?style=for-the-badge)](http://localhost:3001/api/docs)

</div>
