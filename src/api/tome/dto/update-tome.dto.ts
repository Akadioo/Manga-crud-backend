import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsString,
  IsPositive,
  IsUrl,
  IsUUID,
  Matches,
} from 'class-validator';

export class UpdateTomeDto {
  @ApiPropertyOptional({ description: 'Volumen del tomo', example: 1 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  volumen?: number;

  @ApiPropertyOptional({
    description: 'ISBN del tomo',
    example: '978-3-16-148410-0',
  })
  @IsOptional()
  @IsString()
  @Matches(/^(97(8|9))?\d{9}(\d|X)$/)
  isbn?: string;

  @ApiPropertyOptional({ description: 'Formato del tomo', example: 'Tankobon' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional({
    description: 'EAN del tomo',
    example: '1234567890123',
  })
  @IsOptional()
  @IsString()
  @Matches(/^\d{8,13}$/)
  ean?: string;

  @ApiPropertyOptional({ description: 'Precio del tomo', example: 10990 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  price?: number;

  @ApiPropertyOptional({ description: 'Cantidad en stock', example: 15 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  stock?: number;

  @ApiPropertyOptional({
    description: 'URL de la imagen del tomo',
    example: 'https://mangas.com/tomo1.jpg',
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  image_tomo_url?: string;

  @ApiPropertyOptional({
    description: 'ID de la serie del tomo',
    example: '66f5a896-2a39-4985-b92c-adcc45ba8e64',
  })
  @IsOptional()
  @IsUUID('4')
  book_series_id?: string;
}
