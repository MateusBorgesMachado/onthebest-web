# On The Best Estoque

Versão web do app de estoque. Os dados ficam no mesmo projeto Supabase do aplicativo Flutter.

## Local

```bash
npm install
cp .env.example .env
```

Preencha `VITE_SUPABASE_PUBLISHABLE_KEY` no `.env` com a chave publicável do app e rode:

```bash
npm run dev
```

## GitHub Pages

1. Crie o repositório e envie este projeto.
2. Em Settings → Secrets and variables → Actions → Variables, defina `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Em Settings → Pages, escolha GitHub Actions como origem.
4. Se o nome do repositório não for `onthebest-web`, altere `pagesBase` em `vite.config.ts`.

O workflow publica o site a cada push em `main` ou `master`.
