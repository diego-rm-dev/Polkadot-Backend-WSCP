import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PolkadotConfig {
  constructor(private configService: ConfigService) {}

  get mainnetUrl(): string {
    return this.configService.get('POLKADOT_WS_URL', 'wss://rpc.polkadot.io');
  }

  get testnetUrl(): string {
    return this.configService.get('POLKADOT_PRIVATE_RPC_URL', 'wss://polkadot-testnet.diegormdev.site');
  }

  get kusamaUrl(): string {
    return this.configService.get('POLKADOT_KUSAMA_WS_URL', 'wss://kusama-rpc.polkadot.io');
  }

  get privateRpcUrl(): string {
    return this.configService.get('POLKADOT_PRIVATE_RPC_URL', 'wss://polkadot-testnet.diegormdev.site');
  }

  get privateHttpUrl(): string {
    return this.configService.get('POLKADOT_PRIVATE_HTTP_URL', 'https://polkadot-testnet.diegormdev.site');
  }

  get defaultNetwork(): string {
    return this.configService.get('POLKADOT_DEFAULT_NETWORK', 'testnet');
  }

  getApiUrl(network: string): string {
    switch (network.toLowerCase()) {
      case 'mainnet':
      case 'polkadot':
        return this.mainnetUrl;
      case 'testnet':
      case 'westend':
        return this.testnetUrl;
      case 'kusama':
        return this.kusamaUrl;
      case 'private':
        return this.privateRpcUrl;
      default:
        return this.testnetUrl;
    }
  }
}
