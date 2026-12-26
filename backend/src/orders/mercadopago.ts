import { InternalServerErrorException, Logger } from '@nestjs/common';

const logger = new Logger('MercadoPago');

interface PreferenceOrder {
  orderNumber: string;
  currency: string;
  items: { name: string; color: string; qty: number; price: number }[];
}

// Crea una preferencia de Checkout Pro con los datos del pedido ya guardado.
// Devuelve el initPoint: el link al que se manda al cliente para pagar.
export async function createPreference(order: PreferenceOrder) {
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) {
    throw new InternalServerErrorException('Falta MP_ACCESS_TOKEN en el servidor');
  }

  const front = process.env.FRONTEND_URL ?? 'http://localhost:4200';
  const backUrl = `${front}/pedido/${order.orderNumber}`;

  const body: Record<string, unknown> = {
    items: order.items.map((i, idx) => ({
      id: String(idx + 1),
      title: `${i.name} - ${i.color}`.slice(0, 250),
      quantity: i.qty,
      unit_price: i.price,
      currency_id: order.currency,
    })),
    external_reference: order.orderNumber,
    back_urls: { success: backUrl, pending: backUrl, failure: backUrl },
  };

  // Mercado Pago avisa aquí cuando cambia un pago. Lo usamos en el paso 3 (ngrok)
  if (process.env.PUBLIC_API_URL) {
    body.notification_url = `${process.env.PUBLIC_API_URL}/api/orders/webhook`;
  }

  const res = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    logger.error(`Mercado Pago respondió ${res.status}: ${await res.text()}`);
    throw new InternalServerErrorException('No se pudo iniciar el pago con Mercado Pago');
  }

  const data = (await res.json()) as { id: string; init_point: string };
  return { id: data.id, initPoint: data.init_point };
}
