import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Product {
  // id original de Supabase (productos.id), para no duplicar al migrar
  @Prop({ index: true, sparse: true })
  legacyId?: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ default: '' })
  short: string;

  @Prop({ default: '' })
  desc: string;

  @Prop({ required: true, min: 0 })
  price: number;

  // Slug de la categoría: 'figuras', 'hogar', 'utilidad'...
  @Prop({ required: true, index: true })
  cat: string;

  @Prop({ default: '' })
  imageUrl: string;

  @Prop({ default: 'cube' })
  icon: string;

  @Prop({ default: '' })
  tag: string;

  @Prop({ default: true })
  active: boolean;

  @Prop({ default: 0, min: 0 })
  stock: number;

  @Prop({ default: false })
  customizable: boolean;

  @Prop({ default: 'stock', enum: ['stock', 'bajo_pedido'] })
  saleMode: string;

  @Prop({ default: 1, min: 1 })
  packSize: number;

  @Prop({
    type: [{ name: { type: String }, hex: { type: String } }],
    default: [],
  })
  colors: { name: string; hex: string }[];
}

export const ProductSchema = SchemaFactory.createForClass(Product);