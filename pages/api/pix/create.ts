
import type { NextApiRequest, NextApiResponse } from 'next';

type CreatePixBody = {
  name: string;
  message?: string;
  amount: number;
  externalRef?: string;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) return res.status(500).json({ error: 'MP_ACCESS_TOKEN not configured' });

  try {
    const { name, message = '', amount, externalRef } = req.body as CreatePixBody;
    if (!amount || amount <= 0) return res.status(400).json({ error: 'Invalid amount' });

    const description = (message || 'Parede dos Sonhos – Débora & Marcel').slice(0, 255);

    const mpRes = await fetch('https://api.mercadopago.com/v1/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': `${Date.now()}-${Math.random()}`
      },
      body: JSON.stringify({
        transaction_amount: Number(amount.toFixed(2)),
        description,
        payment_method_id: 'pix',
        payer: { first_name: name || 'Convidado' },
        external_reference: externalRef || `parede-dos-sonhos-${Date.now()}`,
      })
    });

    if (!mpRes.ok) {
      const txt = await mpRes.text();
      return res.status(mpRes.status).json({ error: 'MercadoPagoError', details: txt });
    }

    const data = await mpRes.json();
    const tx = data?.point_of_interaction?.transaction_data;
    return res.status(200).json({
      payment_id: data?.id,
      qr_code: tx?.qr_code,
      qr_code_base64: tx?.qr_code_base64,
      copy_and_paste: tx?.qr_code,
      status: data?.status || 'pending'
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'InternalError', details: err?.message || String(err) });
  }
}
