import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateTomeDto {
  @ApiProperty({ description: 'Número de tomo/Volumen del tomo' })
  @IsNumber()
  @IsNotEmpty()
  volumen: number;

  @ApiProperty({ description: 'ISBN del tomo' })
  @IsNotEmpty()
  @IsString()
  isbn: string;

  @ApiProperty({
    description: 'Formato del tomo (ej: Tankobon, B6, 2 en 1, Kanzenban)',
  })
  @IsNotEmpty()
  @IsString()
  type: string;

  @ApiProperty({ description: 'European Article Number del tomo' })
  @IsString()
  @IsOptional()
  ean?: string;

  @ApiProperty({ description: 'Precio del tomo' })
  @IsNotEmpty()
  @IsNumber()
  price: number;

  @ApiProperty({ description: 'Cantidad en stock del tomo' })
  @IsNotEmpty()
  @IsNumber()
  stock: number;

  @ApiProperty({ description: 'URL de la imagen de portada del tomo' })
  @IsOptional()
  @IsString()
  image_tomo_url?: string;

  @ApiProperty({ description: 'ID de la serie de libros asociada' })
  @IsNotEmpty()
  @IsUUID()
  book_series_id: string;
}
