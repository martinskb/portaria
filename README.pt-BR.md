[English](README.md) | **Português**

# Portaria: controle de encomendas

PWA para a portaria de um condomínio: o porteiro registra a chegada de uma encomenda com foto e dá baixa na retirada. Funciona no celular e no PC. Vite + React + TypeScript + Supabase, com deploy na Cloudflare Pages.

> Projeto de demonstração. Regras de proteção de dados em [LGPD.pt-BR.md](LGPD.pt-BR.md).

## Como funciona
- **Porteiro:** registra encomenda (foto, apartamento, nome, transportadora, observação) e dá baixa. Não edita nem apaga nada.
- **Admin:** vê tudo, apaga, cria contas de porteiro e baixa a planilha dos últimos 30 dias.
- Retiradas são apagadas sozinhas (foto e registro) 30 dias depois da retirada; pendentes ficam até serem retiradas.
- Login por usuário e senha (o app completa o e-mail com o domínio definido em `src/lib/config.ts`).

## Montar do zero
1. Crie um projeto no [Supabase](https://supabase.com).
2. No **SQL Editor**, rode `supabase/schema.sql`. Ele cria tabelas, permissões (RLS), a função `dar_baixa` e o bucket privado de fotos.
3. Em **Authentication → Users**, crie a conta do admin (`usuario@dominio`, com o mesmo domínio de `src/lib/config.ts`), marcando *Auto Confirm*.
4. Rode `supabase/seed.sql` para criar o condomínio e o perfil de admin e de porteiro de teste. Ajuste os e-mails dentro dele para os usuários que você criou.
5. **Criar porteiros pelo app:** publique a função `supabase/functions/criar-usuario/index.ts` em *Edge Functions* com **Verify JWT desligado** (ela confere sozinha quem chamou e se é admin).
6. **Limpeza automática (opcional, mas recomendada):** guarde `project_url` e `service_key` no Vault e rode `supabase/limpeza.sql` (instruções no topo do arquivo).
7. Copie `.env.example` para `.env.local` e preencha:
   ```
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=chave anon/publishable
   ```
   Use só a chave **anon/publishable**. Nunca coloque a `service_role` aqui.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

## Checklist de segurança ao montar (faça antes de dar acesso a alguém)
- [ ] **Authentication → Policies:** senha mínima de 8+ caracteres e proteção contra senha vazada ligada. Contas de teste com senha forte e apagadas depois.
- [ ] **Chaves:** no app só a chave anon/publishable. A `service_role`/secret fica apenas no Vault do banco (limpeza) e nas Edge Functions. Nada disso em arquivo versionado: `.env*` já está no `.gitignore`.
- [ ] **Senha do banco** nunca escrita em arquivo do projeto. Se vazar, redefina em *Project Settings → Database*.
- [ ] **Fotos:** o `schema.sql` já cria o bucket privado, só JPEG até 3 MB.
- [ ] **Limpeza automática** de 30 dias ligada (`limpeza.sql`) e conferida no dia seguinte.
- [ ] **Cabeçalhos/CSP** (`public/_headers`) sem bloqueios no console após o deploy.
- [ ] **Dependências:** `npm audit` limpo antes de cada deploy (o `package.json` fixa `glob` e `minimatch` em versões corrigidas via `overrides`).
- [ ] **LGPD:** aviso na portaria, prazo máximo para encomendas pendentes e rotina de atendimento ao morador, conforme [LGPD.pt-BR.md](LGPD.pt-BR.md).

## Deploy na Cloudflare Pages
*Workers & Pages → Create → Pages → Connect to Git*, escolha este repositório:
- Build command: `npm run build`
- Output directory: `dist`
- Variáveis de **build** (não só de execução): `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. Sem elas o app mostra "Configuração ausente".
- Se o projeto for um Worker (workers.dev), o `wrangler.jsonc` já aponta `dist` e faz o fallback de rotas do app (SPA). O endereço `nome.conta.workers.dev` usa o subdomínio da conta; para um endereço próprio, use um domínio personalizado.

Os cabeçalhos de segurança estão em `public/_headers`. Depois do primeiro deploy, abra o app e confira o console do navegador por bloqueios de CSP. A câmera exige HTTPS (a Cloudflare já fornece).

## Migrar para outro banco/condomínio
Crie um novo projeto Supabase e repita os passos acima. Os arquivos em `supabase/migracoes/` são só para bancos criados com versões antigas do schema.

## Estrutura
- `src/`: app React (`pages/`, `lib/`).
- `supabase/`: `schema.sql`, `seed.sql`, `limpeza.sql`, `functions/criar-usuario`, `migracoes/`.
- `public/`: ícones do PWA e `_headers`.
