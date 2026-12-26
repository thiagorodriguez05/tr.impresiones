import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './product.schema';
import { SEED_PRODUCTS } from './seed-data';

@Injectable()
export class ProductsService implements OnModuleInit {
  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
  ) {}

  // Solo carga los productos de ejemplo si la colección está vacía
  async onModuleInit() {
    const count = await this.productModel.countDocuments();
    if (count === 0) {
      await this.productModel.insertMany(SEED_PRODUCTS);
      console.log('Productos de ejemplo cargados en MongoDB');
    }
  }

  // PÚBLICO: solo productos activos. 'todos' significa sin filtro
  findAll(category?: string) {
    const filter: Record<string, unknown> = { active: true };
    if (category && category !== 'todos') {
      filter.cat = category;
    }
    return this.productModel.find(filter).sort({ _id: 1 }).lean();
  }

  // ADMIN: todos, incluidos los inactivos
  findAllAdmin() {
    return this.productModel.find().sort({ _id: 1 }).lean();
  }

  // PÚBLICO: devuelve null si no existe o si el id es inválido (el controlador responde 404)
  findOne(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    return this.productModel.findById(id).lean();
  }

  // ADMIN: crear producto
  create(dto: CreateProductDto) {
    return this.productModel.create(dto);
  }

  // ADMIN: editar cualquier campo enviado
  async update(id: string, dto: UpdateProductDto) {
    this.assertValidId(id);
    const product = await this.productModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
      .lean();
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }
    return product;
  }

  // ADMIN: eliminar producto
  async remove(id: string) {
    this.assertValidId(id);
    const product = await this.productModel.findByIdAndDelete(id).lean();
    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }
    return { deleted: true };
  }

  private assertValidId(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Producto no encontrado');
    }
  }
}