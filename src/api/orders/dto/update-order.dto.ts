import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsIn, IsDate } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateOrderDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsIn(['PENDING', 'APPROVED', 'CANCELLED', 'REJECTED'])
  status?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsIn(['Pending', 'Paid', 'Failed'])
  paymentStatus?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  paymentDate?: Date;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  paymentGatewayTransactionId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  payerEmail?: string;

  @ApiProperty({
    required: false,
    description: 'JSON completo del pago de MercadoPago',
  })
  @IsOptional()
  paymentData?: any;
}
