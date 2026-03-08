import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { CreateTomeDto } from './create-tome.dto';

export class ReadTomeDto extends PartialType(CreateTomeDto) {
  @ApiProperty({ description: 'Número de tomo/Volumen del tomo' })
  @IsNumber()
  @IsOptional()
  volumen?: number;

  @ApiProperty({ description: 'ISBN del tomo' })
  @IsOptional()
  @IsString()
  isbn?: string;

  @ApiProperty({
    description: 'Formato del tomo (ej: Tankobon, B6, 2 en 1, Kanzenban)',
  })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({ description: 'European Article Number del tomo' })
  @IsString()
  @IsOptional()
  ean?: string;

  @ApiProperty({ description: 'Precio del tomo' })
  @IsOptional()
  @IsNumber()
  price?: number;

  @ApiProperty({ description: 'Stock registrado en la entidad Tome' })
  @IsOptional()
  @IsNumber()
  stock?: number;

  @ApiPropertyOptional({
    description:
      'Stock real disponible (sincronizado automáticamente con Inventory.quantityOnHand)',
    example: 15,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  quantityOnHand?: number;

  @ApiProperty({ description: 'URL de la imagen de portada del tomo' })
  @IsOptional()
  @IsString()
  image_tomo_url?: string;

  @ApiProperty({ description: 'ID de la serie de libros asociada' })
  @IsOptional()
  @IsUUID()
  book_series_id?: string;

  @ApiPropertyOptional({
    description: 'Límite de resultados por página (si es 0, trae todos)',
  })
  @IsOptional()
  limit?: number;

  @ApiPropertyOptional({
    description: 'Desplazamiento de resultados (offset)',
  })
  @IsOptional()
  offset?: number;

  @ApiPropertyOptional({
    description: 'Campos a seleccionar separados por comas',
    example: 'id,volumen,price,quantityOnHand',
  })
  @IsOptional()
  selectFields?: string;

  @ApiPropertyOptional({
    description: 'IDs de tomos separados por comas para filtrar varios',
  })
  @IsOptional()
  idsSeparatedByComma?: string;
}
