import { ApiProperty } from '@nestjs/swagger';
import { Address } from 'src/api/addresses/entities/address.entity';
import { OrderDetail } from 'src/api/orders.details/entities/orders.detail.entity';
import { User } from 'src/api/user/entities/user.entity';
import {
  Column,
  Entity,
  Generated,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';

@Entity({ name: 'orders' })
export class Order {
  @ApiProperty()
  @PrimaryColumn('uuid')
  id: string;

  @ApiProperty()
  @Column({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  orderDate: Date;

  @ApiProperty({
    description: 'Estado del pedido aprobado/pendiente/enviando/cancelado',
  })
  @Column({ name: 'status', type: 'varchar', default: 'PENDING' })
  status: string;

  @ApiProperty({ description: 'Precio total del pedido' })
  @Column({ name: 'total_price', type: 'decimal', precision: 10, scale: 2 })
  totalPrice: number;

  @ApiProperty({ description: 'Tipo de pedido Boleta/Factura' })
  @Column({ name: 'type', type: 'varchar' })
  type: string;

  @ApiProperty({ description: 'Método de pago' })
  @Column({
    name: 'payment_gateway',
    type: 'varchar',
    default: 'MercadoPago',
  })
  paymentGateway: string;

  @ApiProperty()
  @Column({ name: 'order_number', type: 'int' })
  @Generated('increment')
  orderNumber: number;

  @ApiProperty()
  @Column({ name: 'gateway_order_id', type: 'varchar', nullable: true })
  paymentGatewayTransactionId: string;

  @ApiProperty()
  @Column({ name: 'payment_status', type: 'varchar' })
  paymentStatus: string;

  @ApiProperty()
  @Column({ name: 'payment_date', type: 'timestamp', nullable: true })
  paymentDate: Date;

  @ApiProperty()
  @Column({
    name: 'purchase_date',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  purchaseDate: Date;

  @ApiProperty()
  @Column({ name: 'payer_email', type: 'varchar', nullable: true })
  payerEmail: string;

  @ApiProperty()
  @Column({ name: 'payment_data', type: 'json', nullable: true })
  paymentData: any;

  @ManyToOne(() => User, (user) => user.orders, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Address, (address) => address.orders, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'addresses_id' })
  address: Address;

  @OneToMany(() => OrderDetail, (detail) => detail.order, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  details: OrderDetail[];
}
