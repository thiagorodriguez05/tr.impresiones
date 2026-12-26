import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  // Nunca guardamos la contraseña, solo su hash
  @Prop({ required: true })
  passwordHash: string;

  @Prop({ default: 'customer', enum: ['customer'] })
  role: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
