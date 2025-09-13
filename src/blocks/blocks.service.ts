import { Injectable, Logger } from '@nestjs/common';
import { PolkadotService } from '../polkadot/polkadot.service';
import { ApiPromise } from '@polkadot/api';
import { ErrorHandlerService } from '../common/services/error-handler.service';
import { PolkadotError, PolkadotErrorCode } from '../common/errors/polkadot-errors';

@Injectable()
export class BlocksService {
  private readonly logger = new Logger(BlocksService.name);

  constructor(
    private readonly polkadotService: PolkadotService,
    private readonly errorHandler: ErrorHandlerService,
  ) {}

  async getLatestBlock(network: string = 'testnet') {
    return this.errorHandler.executeWithRetry(
      async () => {
        try {
          return await this.polkadotService.getLatestBlock(network);
        } catch (error) {
          this.logger.error('Error getting latest block:', error);
          
          if (error.message.includes('Unsupported unsigned extrinsic version')) {
            const api = this.polkadotService.getApi(network);
            const blockHash = await api.rpc.chain.getBlockHash();
            const header = await api.rpc.chain.getHeader(blockHash);
            
            this.logger.warn('Incompatible extrinsic version, returning basic information');
            
            return {
              hash: blockHash.toString(),
              number: header.number.toString(),
              parentHash: header.parentHash.toString(),
              stateRoot: header.stateRoot.toString(),
              extrinsicsRoot: header.extrinsicsRoot.toString(),
              extrinsics: 'N/A (version incompatible)',
              note: 'Extrinsic details unavailable due to version compatibility'
            };
          }
          
          throw this.errorHandler.handleRpcError(error, `getLatestBlock-${network}`);
        }
      },
      `getLatestBlock-${network}`,
      { maxRetries: 2, baseDelay: 1000, maxDelay: 5000 }
    );
  }

  async getBlockByNumber(blockNumber: number, network: string = 'testnet') {
    return this.errorHandler.executeWithRetry(
      async () => {
        try {
          const api = this.polkadotService.getApi(network);
          const blockHash = await api.rpc.chain.getBlockHash(blockNumber);
          const header = await api.rpc.chain.getHeader(blockHash);
          
          return {
            hash: blockHash.toString(),
            number: blockNumber,
            parentHash: header.parentHash.toString(),
            stateRoot: header.stateRoot.toString(),
            extrinsicsRoot: header.extrinsicsRoot.toString(),
            extrinsicsCount: 'N/A (version incompatible)',
            note: 'Extrinsic details unavailable due to version compatibility'
          };
        } catch (error) {
          this.logger.error('Error getting block by number:', error);
          throw this.errorHandler.handleRpcError(error, `getBlockByNumber-${network}-${blockNumber}`);
        }
      },
      `getBlockByNumber-${network}-${blockNumber}`,
      { maxRetries: 2, baseDelay: 1000, maxDelay: 5000 }
    );
  }

  async getBlockByHash(hash: string, network: string = 'testnet') {
    return this.errorHandler.executeWithRetry(
      async () => {
        try {
          const api = this.polkadotService.getApi(network);
          const header = await api.rpc.chain.getHeader(hash);
          
          return {
            hash,
            number: header.number.toNumber(),
            parentHash: header.parentHash.toString(),
            stateRoot: header.stateRoot.toString(),
            extrinsicsRoot: header.extrinsicsRoot.toString(),
            extrinsicsCount: 'N/A (version incompatible)',
            note: 'Extrinsic details unavailable due to version compatibility'
          };
        } catch (error) {
          this.logger.error('Error getting block by hash:', error);
          throw this.errorHandler.handleRpcError(error, `getBlockByHash-${network}-${hash}`);
        }
      },
      `getBlockByHash-${network}-${hash}`,
      { maxRetries: 2, baseDelay: 1000, maxDelay: 5000 }
    );
  }

  async getRecentBlocks(limit: number = 5, network: string = 'testnet') {
    return this.errorHandler.executeWithRetry(
      async () => {
        try {
          const api = this.polkadotService.getApi(network);
          const latestBlockHash = await api.rpc.chain.getBlockHash();
          const header = await api.rpc.chain.getHeader(latestBlockHash);
          const latestBlockNumber = header.number.toNumber();
          
          const blocks = [];
          for (let i = 0; i < limit; i++) {
            const blockNumber = latestBlockNumber - i;
            try {
              const blockHash = await api.rpc.chain.getBlockHash(blockNumber);
              const blockHeader = await api.rpc.chain.getHeader(blockHash);
              
              blocks.push({
                hash: blockHash.toString(),
                number: blockNumber,
                parentHash: blockHeader.parentHash.toString(),
                stateRoot: blockHeader.stateRoot.toString(),
                extrinsicsRoot: blockHeader.extrinsicsRoot.toString(),
                extrinsicsCount: 'N/A (version incompatible)',
                note: 'Extrinsic details unavailable due to version compatibility'
              });
            } catch (error) {
              this.logger.warn(`Error fetching block ${blockNumber}: ${error.message}`);
            }
          }
          
          return blocks;
        } catch (error) {
          this.logger.error('Error getting recent blocks:', error);
          throw this.errorHandler.handleRpcError(error, `getRecentBlocks-${network}`);
        }
      },
      `getRecentBlocks-${network}`,
      { maxRetries: 2, baseDelay: 1000, maxDelay: 5000 }
    );
  }

  async getBlockRange(startBlock: number, endBlock: number, network: string = 'testnet') {
    return this.errorHandler.executeWithRetry(
      async () => {
        try {
          const api = this.polkadotService.getApi(network);
          const blocks = [];
          
          for (let blockNumber = startBlock; blockNumber <= endBlock; blockNumber++) {
            try {
              const blockHash = await api.rpc.chain.getBlockHash(blockNumber);
              const header = await api.rpc.chain.getHeader(blockHash);
              
              blocks.push({
                hash: blockHash.toString(),
                number: blockNumber,
                parentHash: header.parentHash.toString(),
                stateRoot: header.stateRoot.toString(),
                extrinsicsRoot: header.extrinsicsRoot.toString(),
                extrinsicsCount: 'N/A (version incompatible)',
                note: 'Extrinsic details unavailable due to version compatibility'
              });
            } catch (error) {
              this.logger.warn(`Error fetching block ${blockNumber}: ${error.message}`);
            }
          }
          
          return blocks;
        } catch (error) {
          this.logger.error('Error getting block range:', error);
          throw this.errorHandler.handleRpcError(error, `getBlockRange-${network}-${startBlock}-${endBlock}`);
        }
      },
      `getBlockRange-${network}-${startBlock}-${endBlock}`,
      { maxRetries: 2, baseDelay: 1000, maxDelay: 5000 }
    );
  }

  async getBlockMetrics(network: string = 'testnet') {
    return this.errorHandler.executeWithRetry(
      async () => {
        try {
          const api = this.polkadotService.getApi(network);
          const [latestBlock, finalizedBlock] = await Promise.all([
            api.rpc.chain.getHeader().then(header => header.number.toNumber()),
            api.rpc.chain.getFinalizedHead().then(hash => api.rpc.chain.getHeader(hash)).then(header => header.number.toNumber()),
          ]);
          
          return {
            latestBlock,
            finalizedBlock,
            blockTime: '6 seconds',
            totalBlocks: latestBlock
          };
        } catch (error) {
          this.logger.error('Error getting block metrics:', error);
          throw this.errorHandler.handleRpcError(error, `getBlockMetrics-${network}`);
        }
      },
      `getBlockMetrics-${network}`,
      { maxRetries: 2, baseDelay: 1000, maxDelay: 5000 }
    );
  }

  async searchBlocks(query: string, network: string = 'testnet', limit: number = 10) {
    try {
      const api = this.polkadotService.getApi(network);
      const results = [];

      const searchLimit = Math.min(50, 50);

      if (/^\d+$/.test(query)) {
        const blockNumber = parseInt(query);
        try {
          const blockHash = await api.rpc.chain.getBlockHash(blockNumber);
          const blockHeader = await api.rpc.chain.getHeader(blockHash);

          results.push({
            hash: blockHash.toString(),
            number: blockNumber,
            parentHash: blockHeader.parentHash.toString(),
            stateRoot: blockHeader.stateRoot.toString(),
            extrinsicsCount: 'N/A (version incompatible)',
            matchType: 'blockNumber',
            note: 'Extrinsic details unavailable due to version compatibility'
          });

          return results;
        } catch (error) {
          // Block not found, continue with hash search
        }
      }

      const latestBlockHash = await api.rpc.chain.getBlockHash();
      const header = await api.rpc.chain.getHeader(latestBlockHash);
      const latestBlockNumber = header.number.toNumber();

      for (let i = 0; i < searchLimit && results.length < limit; i++) {
        const blockNumber = latestBlockNumber - i;

        try {
          const blockHash = await api.rpc.chain.getBlockHash(blockNumber);
          const blockHeader = await api.rpc.chain.getHeader(blockHash);

          if (blockHash.toString().toLowerCase().includes(query.toLowerCase())) {
            results.push({
              hash: blockHash.toString(),
              number: blockNumber,
              parentHash: blockHeader.parentHash.toString(),
              stateRoot: blockHeader.stateRoot.toString(),
              extrinsicsCount: 'N/A (version incompatible)',
              matchType: 'hash',
              note: 'Extrinsic details unavailable due to version compatibility'
            });
            continue;
          }

          if (blockNumber.toString().includes(query)) {
            results.push({
              hash: blockHash.toString(),
              number: blockNumber,
              parentHash: blockHeader.parentHash.toString(),
              stateRoot: blockHeader.stateRoot.toString(),
              extrinsicsCount: 'N/A (version incompatible)',
              matchType: 'blockNumber',
              note: 'Extrinsic details unavailable due to version compatibility'
            });
            continue;
          }
        } catch (error) {
          this.logger.warn(`Error fetching block ${blockNumber}: ${error.message}`);
        }
      }
      return results;
    } catch (error) {
      this.logger.error('Error searching blocks:', error);
      throw new Error(`Error searching blocks: ${error.message}`);
    }
  }
}