import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { numericTransformer } from '../common/transformers/numeric.transformer';
import { OrderItem } from './order-item.entity';

@Entity({ name: 'orders' })
@Index('IDX_orders_user_id', ['userId'])
export class Order {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id', type: 'int' })
  userId!: number;

  @Column({ name: 'customer_name', length: 100 })
  customerName!: string;

  @Column({ name: 'customer_email', length: 160 })
  customerEmail!: string;

  @Column({ name: 'customer_address', length: 200 })
  customerAddress!: string;

  @Column({ name: 'customer_city', length: 80 })
  customerCity!: string;

  @Column({ name: 'customer_zip', length: 20 })
  customerZip!: string;

  @Column({ name: 'payment_method', length: 30 })
  paymentMethod!: string;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    transformer: numericTransformer,
  })
  subtotal!: number;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    transformer: numericTransformer,
  })
  tax!: number;

  @Column({
    type: 'numeric',
    precision: 10,
    scale: 2,
    transformer: numericTransformer,
  })
  total!: number;

  @Column({ length: 20, default: 'placed' })
  status!: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: ['insert'] })
  items!: OrderItem[];
}
