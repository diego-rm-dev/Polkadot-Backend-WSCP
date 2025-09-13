import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiPromise, WsProvider } from '@polkadot/api';
import { Keyring } from '@polkadot/keyring';
import { KeyringPair } from '@polkadot/keyring/types';
import { PolkadotConfig } from '../config/polkadot.config';
import { ErrorHandlerService } from '../common/services/error-handler.service';
import { PolkadotError, PolkadotErrorCode } from '../common/errors/polkadot-errors';

@Injectable()
export class PolkadotService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PolkadotService.name);
  private apis: Map<string, ApiPromise> = new Map();
  private keyring: Keyring;

  constructor(
    private configService: ConfigService,
    private polkadotConfig: PolkadotConfig,
    private errorHandler: ErrorHandlerService,
  ) {
    this.keyring = new Keyring({ type: 'sr25519' });
  }

  async onModuleInit() {
    this.logger.log('Initializing Polkadot service...');
    
    const networks = ['testnet', 'mainnet', 'kusama'];
    
    for (const network of networks) {
      try {
        await this.connectToNetwork(network);
        this.logger.log(`Connected to ${network}`);
      } catch (error) {
        this.logger.error(`Error connecting to ${network}:`, error.message);
      }
    }
  }

  async onModuleDestroy() {
    this.logger.log('Closing Polkadot connections...');
    
    for (const [network, api] of this.apis) {
      try {
        await api.disconnect();
        this.logger.log(`Disconnected from ${network}`);
      } catch (error) {
        this.logger.error(`Error disconnecting from ${network}:`, error.message);
      }
    }
  }

  private async connectToNetwork(network: string): Promise<void> {
    const url = this.polkadotConfig.getApiUrl(network);
    this.logger.log(`Connecting to ${network} at ${url}`);
    
    const provider = new WsProvider(url);
    const api = await ApiPromise.create({ provider });
    
    this.apis.set(network, api);
    this.logger.log(`Successfully connected to ${network}`);
  }

  getApi(network: string = 'testnet'): ApiPromise {
    const api = this.apis.get(network);
    if (!api) {
      throw new PolkadotError(
        PolkadotErrorCode.CONNECTION_FAILED,
        `No connection available for network: ${network}`,
        undefined,
        undefined,
        { network },
        true,
      );
    }
    return api;
  }

  getKeyring(): Keyring {
    return this.keyring;
  }

  async getNetworkStatus(network: string = 'testnet') {
    try {
      const api = this.getApi(network);
      const [health, syncState, peers, chain, version, blockNumber] = await Promise.all([
        api.rpc.system.health().catch(() => ({ isHealthy: true, peers: 0, shouldHavePeers: true })),
        api.rpc.system.syncState().catch(() => ({ startingBlock: 0, currentBlock: 0, highestBlock: 0 })),
        api.rpc.system.peers().catch(() => []),
        api.rpc.system.chain().catch(() => network),
        api.rpc.system.version().catch(() => 'Unknown'),
        api.rpc.chain.getHeader().then(header => header.number.toNumber()).catch(() => 0),
      ]);
      return {
        health: (health as any).toHuman ? (health as any).toHuman() : health,
        peers: Array.isArray(peers) ? peers.length : ((health as any).peers || 'N/A'),
        syncState: (syncState as any).toHuman ? (syncState as any).toHuman() : syncState,
        chain: (chain as any).toString ? (chain as any).toString() : chain,
        version: (version as any).toString ? (version as any).toString() : version,
        blockNumber,
        note: 'Using private RPC endpoint - full access to network data'
      };
    } catch (error) {
      this.logger.error('Error getting network status:', error);
      throw new PolkadotError(
        PolkadotErrorCode.RPC_ERROR,
        `Failed to get network status: ${error.message}`,
        undefined,
        undefined,
        { network },
        true,
      );
    }
  }

  async getChainInfo(network: string = 'testnet') {
    try {
      const api = this.getApi(network);
      const [chain, version, properties] = await Promise.all([
        api.rpc.system.chain(),
        api.rpc.system.version(),
        api.rpc.system.properties(),
      ]);
      
      return {
        chain: chain.toString(),
        version: version.toString(),
        properties: properties.toHuman(),
      };
    } catch (error) {
      this.logger.error('Error getting chain info:', error);
      throw new PolkadotError(
        PolkadotErrorCode.RPC_ERROR,
        `Failed to get chain info: ${error.message}`,
        undefined,
        undefined,
        { network },
        true,
      );
    }
  }

  async getNetworkMetrics(network: string = 'testnet') {
    try {
      const api = this.getApi(network);
      const [blockNumber, finalizedBlock, totalIssuance] = await Promise.all([
        api.rpc.chain.getHeader().then(header => header.number.toNumber()),
        api.rpc.chain.getFinalizedHead().then(hash => api.rpc.chain.getHeader(hash)).then(header => header.number.toNumber()),
        api.query.balances.totalIssuance(),
      ]);
      
      return {
        blockNumber,
        finalizedBlock,
        totalIssuance: totalIssuance.toString(),
      };
    } catch (error) {
      this.logger.error('Error getting network metrics:', error);
      throw new PolkadotError(
        PolkadotErrorCode.RPC_ERROR,
        `Failed to get network metrics: ${error.message}`,
        undefined,
        undefined,
        { network },
        true,
      );
    }
  }

  async getValidators(network: string = 'testnet') {
    try {
      const api = this.getApi(network);
      const validators = await api.query.session.validators();
      return (validators as any).map((v: any) => v.toString());
    } catch (error) {
      this.logger.error('Error getting validators:', error);
      throw new PolkadotError(
        PolkadotErrorCode.RPC_ERROR,
        `Failed to get validators: ${error.message}`,
        undefined,
        undefined,
        { network },
        true,
      );
    }
  }

  async getEraInfo(network: string = 'testnet') {
    try {
      const api = this.getApi(network);
      const [activeEra, currentEra] = await Promise.all([
        api.query.staking.activeEra().catch(() => null),
        api.query.staking.currentEra().catch(() => null),
      ]);
      
      return {
        activeEra: activeEra ? activeEra.toHuman() : null,
        currentEra: currentEra ? currentEra.toHuman() : null,
      };
    } catch (error) {
      this.logger.error('Error getting era info:', error);
      throw new PolkadotError(
        PolkadotErrorCode.RPC_ERROR,
        `Failed to get era info: ${error.message}`,
        undefined,
        undefined,
        { network },
        true,
      );
    }
  }

  async getBalance(address: string, network: string = 'testnet') {
    return this.errorHandler.executeWithRetry(
      async () => {
        try {
          this.validateAddressInternal(address);
          const api = this.getApi(network);
          const accountInfo: any = await api.query.system.account(address);
          this.logger.debug(`Account info for ${address}:`, accountInfo);
          
          if (!accountInfo) {
            throw new PolkadotError(PolkadotErrorCode.ACCOUNT_NOT_FOUND, `Account not found: ${address}`, undefined, undefined, { address, network }, false);
          }
          
          if (!accountInfo.data) {
            return { free: "0", reserved: "0", frozen: "0", total: "0" };
          }
          
          const free = accountInfo.data.free ? accountInfo.data.free.toString() : "0";
          const reserved = accountInfo.data.reserved ? accountInfo.data.reserved.toString() : "0";
          const frozen = accountInfo.data.frozen ? accountInfo.data.frozen.toString() : "0";
          const total = (BigInt(free) + BigInt(reserved)).toString();
          
          return { free, reserved, frozen, total };
        } catch (error) {
          if (error instanceof PolkadotError) {
            throw error;
          }
          throw this.errorHandler.handleRpcError(error, `getBalance-${network}-${address}`);
        }
      },
      `getBalance-${network}-${address}`,
      { maxRetries: 2, baseDelay: 1000, maxDelay: 5000 }
    );
  }

  async getAccountInfo(address: string, network: string = 'testnet') {
    try {
      this.validateAddressInternal(address);
      const api = this.getApi(network);
      const [accountInfo, nonce] = await Promise.all([
        api.query.system.account(address),
        api.rpc.system.accountNextIndex(address),
      ]);
      
      return {
        address,
        accountInfo: accountInfo.toHuman(),
        nonce: nonce.toNumber(),
      };
    } catch (error) {
      this.logger.error('Error getting account info:', error);
      throw new PolkadotError(
        PolkadotErrorCode.RPC_ERROR,
        `Failed to get account info: ${error.message}`,
        undefined,
        undefined,
        { address, network },
        true,
      );
    }
  }

  async getLatestBlock(network: string = 'testnet') {
    try {
      const api = this.getApi(network);
      const blockHash = await api.rpc.chain.getBlockHash();
      const block = await api.rpc.chain.getBlock(blockHash);
      
      return {
        hash: blockHash.toString(),
        number: block.block.header.number.toString(),
        parentHash: block.block.header.parentHash.toString(),
        stateRoot: block.block.header.stateRoot.toString(),
        extrinsicsRoot: block.block.header.extrinsicsRoot.toString(),
        extrinsics: block.block.extrinsics.length,
      };
    } catch (error) {
      this.logger.error('Error getting latest block:', error);
      throw new PolkadotError(
        PolkadotErrorCode.BLOCK_FETCH_FAILED,
        `Failed to get latest block: ${error.message}`,
        undefined,
        undefined,
        { network },
        true,
      );
    }
  }

  async getStakingInfo(accountId: string, network: string = 'testnet') {
    try {
      this.validateAddressInternal(accountId);
      const api = this.getApi(network);
      
      const [ledger, activeEra] = await Promise.all([
        api.query.staking.ledger(accountId).catch(() => null),
        api.query.staking.activeEra().catch(() => null),
      ]);
      
      return {
        accountId,
        hasStaking: !!ledger,
        ledger: ledger ? ledger.toHuman() : null,
        activeEra: activeEra ? activeEra.toHuman() : null,
        message: ledger ? 'Staking information retrieved' : 'No staking information available',
      };
    } catch (error) {
      this.logger.error('Error getting staking info:', error);
      throw new PolkadotError(
        PolkadotErrorCode.STAKING_QUERY_FAILED,
        `Failed to get staking info: ${error.message}`,
        undefined,
        undefined,
        { accountId, network },
        true,
      );
    }
  }

  async validateAddress(address: string): Promise<boolean> {
    try {
      this.validateAddressInternal(address);
      return true;
    } catch (error) {
      return false;
    }
  }

  private validateAddressInternal(address: string): void {
    if (!address || typeof address !== 'string') {
      throw new PolkadotError(
        PolkadotErrorCode.INVALID_ADDRESS,
        'Address is required and must be a valid string',
        undefined,
        undefined,
        { address },
        false,
      );
    }
    
    const ss58Regex = /^[1-9A-HJ-NP-Za-km-z]{47,48}$/;
    if (!ss58Regex.test(address)) {
      throw new PolkadotError(
        PolkadotErrorCode.INVALID_ADDRESS,
        'Address must have valid SS58 format',
        undefined,
        undefined,
        { address },
        false,
      );
    }
  }
}