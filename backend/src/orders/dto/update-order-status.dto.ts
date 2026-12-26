import { IsIn, IsNotEmpty, IsString } from 'class-validator';

// Estados válidos de un pedido. Deben coincidir con el panel de admin
export const ORDER_STATUSES = [
  'pendiente',
  'pagado',
  'confirmado',
  'en_produccion',
  'enviado',
  'entregado',
  'cancelado',
] as const;


export class UpdateOrderStatusDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(ORDER_STATUSES)
  status: string;
}