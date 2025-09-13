import { Injectable, Logger } from '@nestjs/common';
import { PolkadotService } from '../polkadot/polkadot.service';
import { KeyringPair } from '@polkadot/keyring/types';
import { ApiPromise } from '@polkadot/api';
import { ErrorHandlerService } from '../common/services/error-handler.service';
import { PolkadotError, PolkadotErrorCode } from '../common/errors/polkadot-errors';

@Injectable()
export class AccountsService {
  private readonly logger = new Logger(AccountsService.name);

  constructor(
    private readonly polkadotService: PolkadotService,
    private readonly errorHandler: ErrorHandlerService,
  ) {}

  async createAccount(name?: string): Promise<{ address: string; mnemonic: string; keypair: KeyringPair }> {
    return this.errorHandler.executeWithRetry(
      async () => {
        try {
          const keyring = this.polkadotService.getKeyring();
          const mnemonic = this.generateMnemonic();
          
          if (!mnemonic || mnemonic.split(' ').length !== 12) {
            throw new PolkadotError(
              PolkadotErrorCode.INVALID_MNEMONIC,
              'Error generando mnemonic válido',
              undefined,
              undefined,
              { name },
              false,
            );
          }
          
          const keypair = keyring.addFromMnemonic(mnemonic, { name });
          
          if (!keypair || !keypair.address) {
            throw new PolkadotError(
              PolkadotErrorCode.ACCOUNT_NOT_FOUND,
              'Error creando keypair',
              undefined,
              undefined,
              { name, mnemonic: mnemonic.substring(0, 20) + '...' },
              false,
            );
          }
          
          this.logger.log(`✅ Cuenta creada exitosamente: ${keypair.address}`);
          
          return {
            address: keypair.address,
            mnemonic,
            keypair,
          };
        } catch (error) {
          if (error instanceof PolkadotError) {
            throw error;
          }
          throw this.errorHandler.handleValidationError(error, `createAccount-${name || 'unnamed'}`);
        }
      },
      `createAccount-${name || 'unnamed'}`,
      { maxRetries: 1, baseDelay: 500, maxDelay: 2000 }
    );
  }

  async importAccount(mnemonic: string, name?: string): Promise<{ address: string; keypair: KeyringPair }> {
    return this.errorHandler.executeWithRetry(
      async () => {
        try {
          // Validate mnemonic format
          if (!this.isValidMnemonic(mnemonic)) {
            throw new PolkadotError(
              PolkadotErrorCode.INVALID_MNEMONIC,
              'Mnemonic inválido. Debe ser una frase de 12 o 24 palabras.',
              undefined,
              undefined,
              { name, mnemonicLength: mnemonic.split(' ').length },
              false,
            );
          }
          
          const keyring = this.polkadotService.getKeyring();
          const keypair = keyring.addFromMnemonic(mnemonic, { name });
          
          if (!keypair || !keypair.address) {
            throw new PolkadotError(
              PolkadotErrorCode.ACCOUNT_NOT_FOUND,
              'Error importando keypair',
              undefined,
              undefined,
              { name, mnemonic: mnemonic.substring(0, 20) + '...' },
              false,
            );
          }
          
          this.logger.log(`✅ Cuenta importada exitosamente: ${keypair.address}`);
          
          return {
            address: keypair.address,
            keypair,
          };
        } catch (error) {
          if (error instanceof PolkadotError) {
            throw error;
          }
          throw this.errorHandler.handleValidationError(error, `importAccount-${name || 'unnamed'}`);
        }
      },
      `importAccount-${name || 'unnamed'}`,
      { maxRetries: 1, baseDelay: 500, maxDelay: 2000 }
    );
  }

  async getAccountInfo(address: string, network: string = 'testnet') {
    try {
      const accountInfo = await this.polkadotService.getAccountInfo(address, network);
      const balance = await this.polkadotService.getBalance(address, network);
      
      return {
        address,
        accountInfo: accountInfo,
        balance,
      };
    } catch (error) {
      this.logger.error('Error obteniendo información de cuenta:', error);
      throw new Error(`Error obteniendo información de cuenta: ${error.message}`);
    }
  }

  async getBalance(address: string, network: string = 'testnet') {
    try {
      return await this.polkadotService.getBalance(address, network);
    } catch (error) {
      this.logger.error('Error obteniendo balance:', error);
      throw new Error(`Error obteniendo balance: ${error.message}`);
    }
  }

  async getAccountHistory(address: string, network: string = 'testnet', limit: number = 10) {
    try {
      const api = this.polkadotService.getApi(network);
      
      // Obtener el hash del bloque más reciente
      const latestBlockHash = await api.rpc.chain.getBlockHash();
      const latestBlock = await api.rpc.chain.getBlock(latestBlockHash);
      const latestBlockNumber = latestBlock.block.header.number.toNumber();
      
      const history = [];
      
      // Buscar transacciones en los últimos bloques
      for (let i = 0; i < Math.min(limit, 100); i++) {
        const blockNumber = latestBlockNumber - i;
        if (blockNumber < 0) break;
        
        try {
          const blockHash = await api.rpc.chain.getBlockHash(blockNumber);
          const block = await api.rpc.chain.getBlock(blockHash);
          
          // Buscar transacciones relacionadas con la dirección
          for (const extrinsic of block.block.extrinsics) {
            if (extrinsic.signer && extrinsic.signer.toString() === address) {
              history.push({
                blockNumber,
                blockHash: blockHash.toString(),
                extrinsicHash: extrinsic.hash.toString(),
                method: extrinsic.method.section + '.' + extrinsic.method.method,
                signer: extrinsic.signer.toString(),
                isSigned: extrinsic.isSigned,
                tip: extrinsic.tip?.toString() || '0',
              });
            }
          }
        } catch (error) {
          this.logger.warn(`Error procesando bloque ${blockNumber}:`, error.message);
        }
      }
      
      return history.slice(0, limit);
    } catch (error) {
      this.logger.error('Error obteniendo historial de cuenta:', error);
      throw new Error(`Error obteniendo historial de cuenta: ${error.message}`);
    }
  }

  async validateAddress(address: string): Promise<boolean> {
    try {
      const keyring = this.polkadotService.getKeyring();
      keyring.addFromAddress(address);
      return true;
    } catch (error) {
      return false;
    }
  }

  async getAccountNonce(address: string, network: string = 'testnet'): Promise<number> {
    try {
      const api = this.polkadotService.getApi(network);
      const nonce = await api.rpc.system.accountNextIndex(address);
      return nonce.toNumber();
    } catch (error) {
      this.logger.error('Error obteniendo nonce:', error);
      throw new Error(`Error obteniendo nonce: ${error.message}`);
    }
  }

  async getAccountStakingInfo(address: string, network: string = 'testnet') {
    try {
      return await this.polkadotService.getStakingInfo(address, network);
    } catch (error) {
      this.logger.error('Error obteniendo información de staking:', error);
      throw new Error(`Error obteniendo información de staking: ${error.message}`);
    }
  }

  private generateMnemonic(): string {
    // Usar la función oficial de Polkadot para generar mnemonic válido
    const { mnemonicGenerate } = require('@polkadot/util-crypto');
    return mnemonicGenerate();
  }

  private isValidMnemonic(mnemonic: string): boolean {
    try {
      if (!mnemonic || typeof mnemonic !== 'string') {
        return false;
      }
      
      const words = mnemonic.trim().split(/\s+/);
      return words.length === 12 || words.length === 24;
    } catch (error) {
      return false;
    }
  }
}
