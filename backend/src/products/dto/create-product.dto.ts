import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { ColorDto } from './dto.color';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @IsString()
  @MaxLength(140)
  short: string;

  @IsString()
  @MaxLength(3000)
  desc: string;

  @IsNumber()
  @Min(0)
  price: number;

  // Slug de la categoría: 'figuras', 'hogar', 'utilidad'...
  @IsString()
  @IsNotEmpty()
  cat: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  icon?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  tag?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @IsInt()
  @Min(0)
  stock: number;

  @IsOptional()
  @IsBoolean()
  customizable?: boolean;

  @IsIn(['stock', 'bajo_pedido'])
  saleMode: string;

  @IsInt()
  @Min(1)
  packSize: number;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ColorDto)
  colors: ColorDto[];
}