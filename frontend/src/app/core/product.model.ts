export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  _id: string;
  legacyId?: string;
  name: string;
  short: string;
  desc: string;
  price: number;
  cat: string;
  imageUrl: string;
  icon: string;
  tag: string;
  active: boolean;
  stock: number;
  customizable: boolean;
  saleMode: 'stock' | 'bajo_pedido';
  packSize: number;
  colors: ProductColor[];
}
