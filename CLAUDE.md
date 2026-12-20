# App Missa
- Site (Vite+React) que monta o .pptx da missa da Pascom. Contexto: PRODUCT.md.
- Rodar: `npm run dev` | testar: `npm test` | build: `npm run build`.
- Gerador pptx: `src/lib/pptx.js` (padrão do modelo: fundo preto, Arial 44 / Calibri 60 negrito).
- Dados: `src/lib/store.js` (Supabase se `.env`, senão localStorage); seed do modelo em `src/data/seed.json`.
- Supabase: `supabase/schema.sql` e Edge Function `supabase/functions/buscar-letra`.
- Não commitar `.env`. Fonte: `G:\Desktop\Slides Missa\missa 10-10.pptm`.
- Liturgia (cor/dia pela data): `src/lib/liturgia.js`. Cena animada: `src/Igreja.jsx`. Importar acervo no Supabase: `scripts/importar-acervo.mjs`.
- Fundo animado e modo "só assistir": `src/historia/` (cenários, objetos, bonecos, player); textos em `src/data/historias.js` (13 padroeiros).
