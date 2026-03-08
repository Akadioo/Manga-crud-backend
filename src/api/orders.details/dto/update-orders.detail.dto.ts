import { PartialType } from '@nestjs/swagger';
import { CreateOrderDetailDto } from './create-orders.detail.dto';

export class UpdateOrderDetailDto extends PartialType(CreateOrderDetailDto) {}
