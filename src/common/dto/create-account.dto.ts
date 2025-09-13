import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAccountDto {
  @ApiProperty({ description: 'Nombre de la cuenta', example: 'Mi Cuenta', required: false })
  @IsOptional()
  @IsString()
  name?: string;
}

export class ImportAccountDto {
  @ApiProperty({ description: 'Mnemonic de la cuenta a importar' })
  @IsString()
  mnemonic: string;

  @ApiProperty({ description: 'Nombre de la cuenta', example: 'Cuenta Importada', required: false })
  @IsOptional()
  @IsString()
  name?: string;
}
