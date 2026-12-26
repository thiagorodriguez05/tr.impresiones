import 'dotenv/config';
import { Client } from 'pg';
import mongoose from 'mongoose';
import { ProductSchema } from '../products/product.schema';
// "Chop Boda" -> "chop-boda"
const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-');
// Primera línea de la descripción, para la tarjeta del catálogo
const firstLine = (s: string | null) =>
  (s ?? '').split('\n')[0].replace(/\*/g, '').trim().slice(0, 140);
async function main() {
  const pg = new Client({
    host: process.env.SUPABASE_HOST,
    port: Number(process.env.SUPABASE_PORT ?? 5432),
    user: process.env.SUPABASE_USER,
    password: process.env.SUPABASE_PASSWORD,
    database: process.env.SUPABASE_DATABASE ?? 'postgres',
    ssl: { rejectUnauthorized: false },
  });
  await pg.connect();
  await mongoose.connect(process.env.MONGODB_URI!);
  const Product = mongoose.model('Product', ProductSchema);
  const { rows } = await pg.query(`
    SELECT p.*, c.nombre AS categoria_nombre
    FROM public.productos p
    LEFT JOIN public.categorias c ON c.id = p.categoria_id
    ORDER BY p.id
  `);
  for (const r of rows) {
    await Product.updateOne(
      { legacyId: String(r.id) },
      {
        $set: {
          legacyId: String(r.id),
          name: r.nombre,
          short: firstLine(r.descripcion),
          desc: r.descripcion ?? '',
          price: Number(r.precio),
          cat: r.categoria_nombre ? slugify(r.categoria_nombre) : 'sin-categoria',
          imageUrl: r.imagen_url ?? '',
          icon: 'cube',
          tag: r.personalizado ? 'Personalizable' : '',
          active: r.activo,
          stock: Number(r.stock),
          customizable: r.personalizado,
          saleMode: r.modalidad_venta,
          packSize: Number(r.unidades_por_paquete),
        },
        // Solo al crear: así no se pisan los colores que edites después
        $setOnInsert: {
          colors: [{ name: 'Estándar', hex: '#ff7a1a' }],
        },
      },
      { upsert: true },
    );
  }
  console.log(`Migrados ${rows.length} productos`);
  await pg.end();
  await mongoose.disconnect();
}
main().catch(err => {
  console.error(err);
  process.exit(1);
});
