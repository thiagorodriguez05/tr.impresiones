import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import type { AuthenticatedRequest } from '../common/interfaces/authenticated-request.interface';
import { CustomerGuard } from '../common/guards/customer.guard';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { OptionalCustomerAuthGuard } from '../common/guards/optional-customer-auth.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { createPreference } from './mercadopago';
import { OrdersService } from './orders.service';


@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // PÚBLICO (invitado o cliente logueado) · POST /api/orders → pedido sin pago (WhatsApp)
  @Post()
  @UseGuards(OptionalCustomerAuthGuard)
  create(@Body() dto: CreateOrderDto, @Req() req: AuthenticatedRequest) {
    return this.ordersService.create(dto, req.user?.sub);
  }

  // PÚBLICO (invitado o cliente logueado) · POST /api/orders/checkout → pedido + link de pago
  @Post('checkout')
  @UseGuards(OptionalCustomerAuthGuard)
  async checkout(@Body() dto: CreateOrderDto, @Req() req: AuthenticatedRequest) {
    const order = await this.ordersService.create(dto, req.user?.sub);
    const pref = await createPreference(order);

    return {
      orderNumber: order.orderNumber,
      total: order.total,
      initPoint: pref.initPoint,
    };
  }

  // ADMIN · GET /api/orders → todos los pedidos
  @Get()
  @UseGuards(JwtAuthGuard)
  findAll() {
    return this.ordersService.findAll();
  }

  // CLIENTE · GET /api/orders/my-orders → solo los pedidos de este cliente
  @Get('my-orders')
  @UseGuards(CustomerGuard)
  findMyOrders(@Req() req: AuthenticatedRequest) {
    return this.ordersService.findMyOrders(req.user!.sub);
  }

  // ADMIN · PATCH /api/orders/:id/status → cambia el estado de un pedido
  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.ordersService.updateStatus(id, dto.status);
  }
}
