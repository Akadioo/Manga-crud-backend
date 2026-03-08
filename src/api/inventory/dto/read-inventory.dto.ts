import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID, IsInt, Min, Max, IsString } from 'class-validator';

export class ReadInventoryDto {
  @ApiPropertyOptional({
    description: 'ID único del registro de inventario',
    example: '6bfc1f2c-7c24-4f22-81cc-2b8f7a9e91a3',
  })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiPropertyOptional({
    description: 'ID del tomo asociado a este inventario',
    example: '12eab7b2-9d2c-43ff-8fa2-229d318fa440',
  })
  @IsOptional()
  @IsUUID()
  tomeId?: string;

  @ApiPropertyOptional({
    description: 'Cantidad actual disponible en stock',
    example: 25,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  quantityOnHand?: number;

  @ApiPropertyOptional({
    description:
      'Nombre o palabra clave para filtrar por manga o serie relacionada',
    example: 'Chainsaw Man',
  })
  @IsOptional()
  @IsString()
  mangaName?: string;

  @ApiPropertyOptional({
    description:
      'Límite de resultados por página (si se usa paginación). Si es 0, devuelve todos los resultados.',
    example: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  limit?: number;

  @ApiPropertyOptional({
    description: 'Número de registros a omitir para paginación (offset)',
    example: 0,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  offset?: number;

  @ApiPropertyOptional({
    description: 'Campos a seleccionar, separados por comas',
    example: 'id,quantityOnHand,tomeId',
  })
  @IsOptional()
  @IsString()
  selectFields?: string;

  @ApiPropertyOptional({
    description: 'IDs separados por comas para filtrar varios inventarios',
    example:
      '6bfc1f2c-7c24-4f22-81cc-2b8f7a9e91a3,8ae9a33d-7131-4b3b-9932-7c9d62d8c04e',
  })
  @IsOptional()
  @IsString()
  idsSeparatedByComma?: string;
}
