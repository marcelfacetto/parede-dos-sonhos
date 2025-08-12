
import type { NextApiRequest, NextApiResponse } from 'next';

async function fetchPayment(paymentId: string) {
  const r = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
    headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` }
  });
  if (!r.ok) {
    const txt = await r.text();
    throw new Error(`MP fetch payment error: ${txt}`);
  }
  return r.json();
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const secret = req.query?.secret;
    if (process.env.WEBHOOK_VERIFY_TOKEN && secret !== process.env.WEBHOOK_VERIFY_TOKEN) {
      // Optionally block here:
      // return res.status(401).json({ error: 'Invalid webhook secret' });
    }

    const body = req.body as any;
    const paymentId = body?.data?.id || body?.id || (body?.resource ? String(body.resource).split('/').pop() : null);
    if (!paymentId) {
      return res.status(200).json({ ok: true, note: 'No payment id' });
    }

    const payment = await fetchPayment(paymentId);
    const status = payment?.status;

    if (status === 'approved') {
      console.log('[PIX APROVADO]', {
        id: payment?.id,
        amount: payment?.transaction_amount,
        external_reference: payment?.external_reference,
        payer: payment?.payer?.first_name,
      });
      // TODO: persist in DB & emit realtime event
    }

    return res.status(200).json({ ok: true });
  } catch (err: any) {
    console.error('Webhook error:', err?.message || err);
    return res.status(200).json({ ok: true });
  }
}

export const config = { api: { bodyParser: true } };
