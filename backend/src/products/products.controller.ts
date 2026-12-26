import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // PÚBLICO · GET /api/products → solo productos activos
  // GET /api/products?category=hogar → solo esa categoría
  @Get()
  findAll(@Query('category') category?: string) {
    return this.productsService.findAll(category);
  }

  // ADMIN · GET /api/products/admin/all → todos, incluidos los inactivos
  // Debe ir ANTES de ':id', si no Nest lo toma como un id
  @Get('admin/all')
  @UseGuards(JwtAuthGuard)
  findAllAdmin() {
    return this.productsService.findAllAdmin();
  }

  // PÚBLICO · GET /api/products/:id
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const product = await this.productsService.findOne(id);
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }
    return product;
  }

  // ADMIN · POST /api/products
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  // ADMIN · PATCH /api/products/:id → edita cualquier campo (precio, stock, colores, activo...)
  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.productsService.update(id, dto);
  }

  // ADMIN · DELETE /api/products/:id
  // Los pedidos guardan una copia de cada producto, así que borrarlo no afecta pedidos viejos
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}