
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Schema as MongooseSchema, Types } from 'mongoose';
import { ORDER_STATUSES } from './dto/update-order-status.dto';

@Schema({ _id: false })
class CustomerDetails {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  surname?: string;

  @Prop({ trim: true })
  dni?: string;

  @Prop({ trim: true, lowercase: true })
  email?: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({ trim: true })
  country?: string;

  @Prop({ trim: true })
  contact?: string;

  @Prop({ trim: true })
  address?: string;
}

@Schema({ _id: false })
class ShippingDetails {
  @Prop({ required: true, enum: ['envio', 'retiro'] })
  method: string;

  @Prop({ trim: true })
  province?: string;

  @Prop({ trim: true })
  locality?: string;

  @Prop({ trim: true })
  postalCode?: string;

  @Prop({ trim: true })
  address?: string;
}

@Schema({ timestamps: true })
export class Order {
  @Prop({ required: true, unique: true })
  orderNumber: string;

  // Usuario propietario del pedido (opcional para invitados).
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    index: true,
  })
  userId?: Types.ObjectId;

  // Productos comprados: se conserva una copia de sus datos.
  @Prop({
    type: [
      {
        productId: {
          type: MongooseSchema.Types.ObjectId,
          ref: 'Product',
        },
        name: { type: String, required: true },
        color: { type: String, required: true },
        price: { type: Number, required: true },
        qty: { type: Number, required: true, min: 1 },
        subtotal: { type: Number, required: true },
      },
    ],
    default: [],
  })
  items: {
    productId: Types.ObjectId;
    name: string;
    color: string;
    price: number;
    qty: number;
    subtotal: number;
  }[];

  @Prop({ required: true, min: 0 })
  total: number;

  @Prop({ required: true })
  currency: string;

  // Datos completos del comprador.
  @Prop({ type: CustomerDetails })
  customerDetails?: CustomerDetails;

  // Información de entrega o retiro.
  @Prop({ type: ShippingDetails })
  shipping?: ShippingDetails;

  // Campos anteriores: se conservan por compatibilidad.
  @Prop({ required: true, trim: true })
  customerName: string;

  @Prop({ required: true, trim: true })
  country: string;

  @Prop({ required: true, trim: true })
  contact: string;

  // Estado del pedido.
  @Prop({ default: 'pendiente', enum: [...ORDER_STATUSES], index: true })
  status: string;

  // Referencia a la cuenta del cliente (opcional).
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', index: true })
  customer?: Types.ObjectId;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
