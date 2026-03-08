import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsInt, Min } from 'class-validator';

export class CreateInventoryDto {
  @ApiProperty({ description: 'ID del tomo asociado' })
  @IsUUID('4', { message: 'El ID del tomo debe ser un UUID válido' })
  tomeId: string;

  @ApiProperty({ description: 'Cantidad inicial disponible', example: 10 })
  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @Min(0, { message: 'La cantidad no puede ser negativa' })
  quantityOnHand: number;
}
