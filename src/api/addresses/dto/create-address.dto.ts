import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional } from 'class-validator';

export class CreateAddressDto {
  @ApiProperty({ default: 'Chile' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({ example: 'Región Metropolitana' })
  @IsString()
  region: string;

  @ApiProperty({ example: 'Santiago' })
  @IsString()
  province: string;

  @ApiProperty({ example: 'Providencia' })
  @IsString()
  district: string;

  @ApiProperty({ example: 'Calle Falsa' })
  @IsString()
  street: string;

  @ApiProperty({ example: '1234ABCD' })
  @IsString()
  number: string;

  @ApiProperty({
    required: false,
    example: 'Departamento 56, cerca del parque',
  })
  @IsOptional()
  @IsString()
  aditional_information?: string;

  @ApiProperty({
    description: 'UUID del usuario asociado',
    example: '8fe194bb-8ef8-4f13-877a-973ff97d8a41',
  })
  @IsUUID()
  userId: string;
}
