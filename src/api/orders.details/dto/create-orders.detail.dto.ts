import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsNumber, Min, IsNotEmpty } from 'class-validator';

export class CreateOrderDetailDto {
  @ApiProperty({ description: 'UUID del tomo comprado' })
  @IsUUID('4', { message: 'El ID del tomo debe ser un UUID válido' })
  @IsNotEmpty({ message: 'El campo tomeId es obligatorio' })
  tomeId: string;

  @ApiProperty({ description: 'Cantidad del tomo comprado' })
  @IsNumber()
  @Min(1, { message: 'La cantidad mínima es 1' })
  quantity: number;

  @ApiProperty({ description: 'Precio unitario del tomo' })
  @IsNumber()
  @Min(0, { message: 'El precio unitario no puede ser negativo' })
  unitPrice: number;
}
