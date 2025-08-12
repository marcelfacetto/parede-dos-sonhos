
import { useMemo, useState } from 'react';

const VALOR_AZULEJO = 200;

type PixCreateResponse = {
  payment_id: string;
  qr_code: string;
  qr_code_base64: string;
  copy_and_paste: string;
  status: string;
};

type Tile = { id: string; name: string; amount: number; };

function currencyBRL(n: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);
}

function pattern(i: number) {
  const svgs = [
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>
      <rect width='120' height='120' fill='white'/>
      <g fill='none' stroke='%230a4c8a' stroke-width='3'>
        <rect x='6' y='6' width='108' height='108' rx='6'/>
        <circle cx='60' cy='60' r='28'/>
      </g>
      <path d='M60 25c10 8 14 14 14 20s-6 14-14 20c-8-6-14-14-14-20s4-12 14-20Z' fill='%230a4c8a' opacity='.15'/>
    </svg>`,
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>
      <rect width='120' height='120' fill='white'/>
      <g stroke='%230a4c8a' stroke-width='3' fill='none'>
        <rect x='8' y='8' width='104' height='104' rx='8'/>
      </g>
      <path d='M60 32c8 0 14 6 14 14 0 4-2 8-5 10 6 1 11 6 11 12 0 8-8 16-20 18-12-2-20-10-20-18 0-6 5-11 11-12-3-2-5-6-5-10 0-8 6-14 14-14Z' fill='%230a4c8a' opacity='.2'/>
    </svg>`,
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>
      <rect width='120' height='120' fill='white'/>
      <g fill='none' stroke='%230a4c8a' stroke-width='2.5'>
        <circle cx='60' cy='60' r='40'/>
        <circle cx='60' cy='60' r='18'/>
      </g>
      <g fill='%230a4c8a'>
        <circle cx='60' cy='20' r='4'/>
        <circle cx='100' cy='60' r='4'/>
        <circle cx='60' cy='100' r='4'/>
        <circle cx='20' cy='60' r='4'/>
      </g>
    </svg>`,
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>
      <rect width='120' height='120' fill='white'/>
      <path d='M30 60c0-16 14-30 30-30s30 14 30 30-14 30-30 30-30-14-30-30Zm15 0c0 8 7 15 15 15s15-7 15-15-7-15-15-15-15 7-15 15Z' fill='none' stroke='%230a4c8a' stroke-width='3'/>
      <rect x='8' y='8' width='104' height='104' rx='10' fill='none' stroke='%230a4c8a' stroke-width='2'/>
    </svg>`,
    `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>
      <rect width='120' height='120' fill='white'/>
      <g fill='none' stroke='%230a4c8a' stroke-width='3'>
        <rect x='10' y='10' width='100' height='100' rx='6'/>
        <path d='M60 30c12 0 22 10 22 22S72 74 60 74 38 64 38 52 48 30 60 30Zm0 14c-4 0-8 4-8 8s4 8 8 8 8-4 8-8-4-8-8-8Z'/>
      </g>
    </svg>`,
  ];
  return `url("data:image/svg+xml,${encodeURIComponent(svgs[i % svgs.length])}")`;
}

export default function Home() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('Parede dos Sonhos – Débora & Marcel');
  const [amount, setAmount] = useState<number>(200);
  const [qrBase64, setQrBase64] = useState<string>('');
  const [copyPaste, setCopyPaste] = useState<string>('');
  const [tiles, setTiles] = useState<Tile[]>([]);
  const qtd = useMemo(() => Math.floor((amount || 0) / VALOR_AZULEJO), [amount]);

  async function createPix() {
    setQrBase64('');
    setCopyPaste('');
    const r = await fetch('/api/pix/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, message, amount }),
    });
    const j: PixCreateResponse = await r.json();
    if (!r.ok) {
      alert('Erro ao criar Pix: ' + ((j as any)?.details || (j as any)?.error));
      return;
    }
    setQrBase64(j.qr_code_base64);
    setCopyPaste(j.copy_and_paste);
  }

  function markPaid() {
    const now = Date.now();
    const newTiles: Tile[] = [];
    for (let i = 0; i < qtd; i++) {
      newTiles.push({ id: `${now}-${i}`, name: name || 'Convidado', amount });
    }
    setTiles(t => [...newTiles, ...t]);
    setQrBase64('');
    setCopyPaste('');
    setAmount(200);
    setMessage('Parede dos Sonhos – Débora & Marcel');
    setName('');
  }

  const totalAzulejos = tiles.length;

  return (
    <div style={{ minHeight: '100vh', background: '#f7f6f2', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Arial' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 16px' }}>
        <h1 style={{ fontSize: 32, margin: 0, color: '#0a4c8a' }}>Débora & Marcel — Parede dos Sonhos</h1>
        <p style={{ marginTop: 8, color: '#333' }}>A cada R$ 200 você adiciona um azulejo ao nosso mural.</p>

        <div style={{ display: 'grid', gap: 16, gridTemplateColumns: '1fr', marginTop: 16 }}>
          <div style={{ border: '1px solid #e6e3da', borderRadius: 12, padding: 16, background: '#fff' }}>
            <h3 style={{ marginTop: 0 }}>Contribuir</h3>
            <div style={{ display: 'grid', gap: 8 }}>
              <input placeholder="Seu nome (como quer no azulejo)" value={name} onChange={e=>setName(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <input placeholder="Mensagem (opcional)" value={message} onChange={e=>setMessage(e.target.value)} style={{ padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
              <div style={{ display: 'flex', gap: 8 }}>
                <input type="number" min={1} value={amount} onChange={e=>setAmount(Number(e.target.value))} style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid #ddd' }} />
                <button onClick={createPix} style={{ padding: '10px 16px', borderRadius: 8, background: '#2e5d50', color: '#fff', border: 0 }}>Gerar QR Pix</button>
              </div>
              <div style={{ fontSize: 14, color: '#333' }}>Isso rende <b>{qtd}</b> {qtd === 1 ? 'azulejo' : 'azulejos'}.</div>
            </div>

            {qrBase64 && (
              <div style={{ marginTop: 12 }}>
                <img src={`data:image/png;base64,${qrBase64}`} alt="QR Pix" style={{ width: 220, height: 220 }} />
                {copyPaste && (
                  <>
                    <p style={{ fontSize: 12, color: '#555' }}>Copia e Cola:</p>
                    <textarea readOnly value={copyPaste} rows={4} style={{ width: '100%', border: '1px solid #ddd', borderRadius: 8, padding: 8, fontSize: 12 }} />
                  </>
                )}
                <div style={{ marginTop: 8 }}>
                  <button onClick={markPaid} style={{ padding: '8px 12px', borderRadius: 8, background: '#0a4c8a', color: '#fff', border: 0 }}>Já paguei</button>
                </div>
              </div>
            )}
          </div>

          <div>
            <h3 style={{ margin: '16px 0 8px' }}>Mural ao vivo</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: 8 }}>
              {tiles.map((t, idx) => (
                <div key={t.id} style={{
                  paddingTop: '100%',
                  position: 'relative',
                  borderRadius: 6,
                  border: '1px solid #e6e3da',
                  backgroundImage: pattern(idx),
                  backgroundSize: '120px 120px',
                  backgroundPosition: 'center'
                }}>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: 'rgba(255,255,255,0.9)', padding: '4px 6px', borderRadius: 4, textAlign: 'center', maxWidth: '90%' }}>
                      <div style={{ fontWeight: 700, fontSize: 12, color: '#222' }}>{t.name}</div>
                      <div style={{ fontSize: 11, color: '#444' }}>{currencyBRL(t.amount)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 8, fontSize: 14, color: '#333' }}>Total de azulejos: <b>{totalAzulejos}</b></div>
          </div>
        </div>
      </div>
    </div>
  );
}
