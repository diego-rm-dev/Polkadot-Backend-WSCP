import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsIn } from 'class-validator';

export class TransferDto {
  @ApiProperty({
    description: 'Dirección de la cuenta origen',
    example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
  })
  @IsString()
  @IsNotEmpty()
  from: string;

  @ApiProperty({
    description: 'Dirección de la cuenta destino',
    example: '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty',
  })
  @IsString()
  @IsNotEmpty()
  to: string;

  @ApiProperty({
    description: 'Cantidad a transferir en unidades más pequeñas',
    example: '1000000000000',
  })
  @IsString()
  @IsNotEmpty()
  amount: string;

  @ApiProperty({
    description: 'Mnemonic de la cuenta origen para firmar la transacción',
    example: 'bright shove bus avoid act zero bag female leisure easily festival manage',
  })
  @IsString()
  @IsNotEmpty()
  mnemonic: string;

  @ApiProperty({
    description: 'Red a usar para la transacción',
    example: 'testnet',
    enum: ['testnet', 'mainnet', 'kusama'],
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsIn(['testnet', 'mainnet', 'kusama'])
  network?: string;
}

export class EstimateFeeDto {
  @ApiProperty({
    description: 'Dirección de la cuenta origen',
    example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
  })
  @IsString()
  @IsNotEmpty()
  from: string;

  @ApiProperty({
    description: 'Dirección de la cuenta destino',
    example: '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty',
  })
  @IsString()
  @IsNotEmpty()
  to: string;

  @ApiProperty({
    description: 'Cantidad a transferir en unidades más pequeñas',
    example: '1000000000000',
  })
  @IsString()
  @IsNotEmpty()
  amount: string;

  @ApiProperty({
    description: 'Red a usar para la estimación',
    example: 'testnet',
    enum: ['testnet', 'mainnet', 'kusama'],
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsIn(['testnet', 'mainnet', 'kusama'])
  network?: string;
}