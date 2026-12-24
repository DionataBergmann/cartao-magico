# Cartão Mágico 🎄

Cartão de Natal animado com fotos da família, neve e música, pra mandar no WhatsApp.

- `/` — tela de criação (nome, para quem, até 5 fotos, mensagem)
- `/c/[id]` — o cartão (presente para abrir → fotos, mensagem e "Faça o seu")
- `/c/[id]/opengraph-image` — prévia do link no WhatsApp com o nome da família
- `/api/cards` — salva o cartão; `/api/cleanup` — apaga cartões com mais de 30 dias (Cron da Vercel)

A música é "Jingle Bells" (domínio público) sintetizada no navegador, sem arquivo de áudio.

## Rodar local

```bash
npm install
npm run dev
```

Sem Blob configurado, as fotos ficam na pasta `.data/` (só pra desenvolvimento).

## Deploy na Vercel

1. Importe o repositório na Vercel.
2. Em **Storage**, crie um **Blob** (privado) e conecte ao projeto. As fotos são servidas por `/api/foto`.
3. Variáveis de ambiente:
   - `NEXT_PUBLIC_SITE_URL` = `https://www.cartaomagico.shop` (opcional, é o padrão)
   - `CRON_SECRET` = qualquer texto longo e aleatório
4. Em **Domains**, adicione `cartaomagico.shop` e configure o DNS no registrador.
