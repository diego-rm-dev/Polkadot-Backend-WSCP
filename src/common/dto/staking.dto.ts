import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsIn, IsArray } from 'class-validator';

export class BondDto {
  @ApiProperty({
    description: 'Dirección de la cuenta que realiza el bond',
    example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
  })
  @IsString()
  @IsNotEmpty()
  account: string;

  @ApiProperty({
    description: 'Cantidad de tokens a hacer bond',
    example: '1000000000000000',
  })
  @IsString()
  @IsNotEmpty()
  amount: string;

  @ApiProperty({
    description: 'Dirección del controlador (opcional)',
    example: '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty',
    required: false,
  })
  @IsOptional()
  @IsString()
  controller?: string;

  @ApiProperty({
    description: 'Mnemonic de la cuenta para firmar la transacción',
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

export class UnbondDto {
  @ApiProperty({
    description: 'Dirección de la cuenta que realiza el unbond',
    example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
  })
  @IsString()
  @IsNotEmpty()
  account: string;

  @ApiProperty({
    description: 'Cantidad de tokens a hacer unbond',
    example: '1000000000000000',
  })
  @IsString()
  @IsNotEmpty()
  amount: string;

  @ApiProperty({
    description: 'Mnemonic de la cuenta para firmar la transacción',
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

export class NominateDto {
  @ApiProperty({
    description: 'Dirección de la cuenta que realiza la nominación',
    example: '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY',
  })
  @IsString()
  @IsNotEmpty()
  account: string;

  @ApiProperty({
    description: 'Lista de direcciones de validadores a nominar',
    example: ['5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY', '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  validators: string[];

  @ApiProperty({
    description: 'Mnemonic de la cuenta para firmar la transacción',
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
