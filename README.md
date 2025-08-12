# Parede dos Sonhos — Débora & Marcel (Pix dinâmico Mercado Pago)

Pronto para deploy na **Vercel** com **Next.js + TypeScript**. Inclui:
- `/pages/index.tsx` (frontend com mural e geração de QR Pix)
- `/pages/api/pix/create.ts` (cria cobrança Pix no Mercado Pago)
- `/pages/api/pix/webhook.ts` (webhook de confirmação)
- `package.json` com **React / Next / TypeScript e @types** para resolver o erro `react/jsx-runtime`
- `tsconfig.json`

## Como publicar (via GitHub)

1. Crie um repositório no GitHub e suba **todos os arquivos** desta pasta.
2. Na Vercel: **Add New → Project → Import Git Repository** e escolha esse repositório.
3. Em **Settings → Environment Variables**, configure:
   - `MP_ACCESS_TOKEN` = seu token **TEST** (depois troque pelo **APP_USR-...** de produção)
   - `WEBHOOK_VERIFY_TOKEN` = um segredo seu (ex.: `segredo-123`)
   - `BASE_URL` = `https://mural.seudominio.com` (depois que o domínio estiver conectado)
4. Deploy.
5. Em **Domains**, adicione `mural.seudominio.com` e crie o **CNAME** no Wix apontando para o valor que a Vercel mostrar.
6. No Mercado Pago, ative o **Webhook** para `https://mural.seudominio.com/api/pix/webhook?secret=SEU_WEBHOOK_VERIFY_TOKEN` (evento **payment**).

## Rodar localmente
```bash
npm install
npm run dev
```
Crie `.env.local` com:
```
MP_ACCESS_TOKEN=TEST-xxxxx
WEBHOOK_VERIFY_TOKEN=segredo-123
BASE_URL=http://localhost:3000
```
