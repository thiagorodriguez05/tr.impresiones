import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Product } from '../products/product.schema';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order } from './order.schema';

// Debe coincidir con la moneda de frontend/src/app/core/config.ts
const CURRENCY = 'ARS';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
    @InjectModel(Order.name) private readonly orderModel: Model<Order>,
  ) {}

  // customerId es opcional: viene solo si el cliente compró con sesión iniciada
  async create(dto: CreateOrderDto, customerId?: string) {
    // 1. Buscar los productos reales en MongoDB (una sola consulta)
    const ids = [...new Set(dto.items.map(i => i.productId))];
    const products = await this.productModel
      .find({ _id: { $in: ids }, active: true })
      .lean();
    const byId = new Map(products.map(p => [String(p._id), p]));

    // 2. Calcular cada línea con el precio de la base, nunca con el del navegador
    const items = dto.items.map(item => {
      const product = byId.get(item.productId);
      if (!product) {
        throw new BadRequestException(`Producto no disponible: ${item.productId}`);
      }

      const color = product.colors.find(c => c.name === item.color);
      if (!color) {
        throw new BadRequestException(
          `Color "${item.color}" no disponible para ${product.name}`,
        );
      }

      return {
        productId: product._id,
        name: product.name,
        color: color.name,
        price: product.price,
        qty: item.qty,
        subtotal: product.price * item.qty,
      };
    });

    const total = items.reduce((sum, i) => sum + i.subtotal, 0);

    // 3. Guardar el pedido con estado "pendiente"
const order = await this.orderModel.create({
  orderNumber: this.generateNumber(),

  // Usuario registrado, si inició sesión.
  customer: customerId ? new Types.ObjectId(customerId) : undefined,

  // Productos y precios calculados por el servidor.
  items,
  total,
  currency: CURRENCY,

  // Datos anteriores: los mantenemos por compatibilidad.
  customerName: dto.customer.name,
  country: dto.customer.country,
  contact: dto.customer.contact,

  // Datos completos del comprador.
  customerDetails: {
    name: dto.customer.name,
    surname: dto.customer.surname,
    dni: dto.customer.dni,
    email: dto.customer.email,
    phone: dto.customer.phone,
    country: dto.customer.country,
    contact: dto.customer.contact,
    address: dto.customer.address,
  },

  // Información de entrega o retiro.
  shipping: dto.shipping
    ? {
        method: dto.shipping.method,
        province: dto.shipping.province,
        locality: dto.shipping.locality,
        postalCode: dto.shipping.postalCode,
        address: dto.shipping.address,
      }
    : undefined,
});

    return {
      orderNumber: order.orderNumber,
      total: order.total,
      currency: order.currency,
      status: order.status,
      items: order.items.map(i => ({
        name: i.name,
        color: i.color,
        qty: i.qty,
        price: i.price,
        subtotal: i.subtotal,
      })),
    };
  }

  // ADMIN: lista de pedidos, del más nuevo al más viejo
  findAll() {
    return this.orderModel.find().sort({ _id: -1 }).lean();
  }

  // CLIENTE: solo los pedidos de este cliente
  findMyOrders(customerId: string) {
    return this.orderModel
      .find({ customer: new Types.ObjectId(customerId) })
      .sort({ _id: -1 })
      .lean();
  }

  // ADMIN: cambia el estado de un pedido
  async updateStatus(id: string, status: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Pedido no encontrado');
    }
    const order = await this.orderModel
      .findByIdAndUpdate(id, { $set: { status } }, { new: true, runValidators: true })
      .lean();
    if (!order) {
      throw new NotFoundException('Pedido no encontrado');
    }
    return order;
  }

  private generateNumber(): string {
    const time = Date.now().toString(36).toUpperCase();
    const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
    return `TR-${time}${rand}`;
  }
}
