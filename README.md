# Camp Tournament Manager

Gerenciamento automatizado de campeonatos EA FC no formato Camp (2 grupos × 6, quartas, final de grupo, final ida/volta).

## Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS 4
- **Supabase** (schema + auth + Realtime prontos na migration)
- **Modo local** (localStorage) para usar sem configurar banco

## Começar agora (modo local)

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) → **Entrar** (modo local) → **Dados demo** no dashboard.

Fluxo típico:

1. Cadastrar / usar jogadores demo
2. Criar campeonato (12 vagas)
3. Inscrever participantes + times
4. **Sortear Grupos** → gera 3 jogos por grupo
5. Registrar resultados → quartas, finais e final geral avançam sozinhas
6. Ranking e histórico atualizam automaticamente

## Produção com Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Execute [`supabase/migrations/001_initial.sql`](supabase/migrations/001_initial.sql) no SQL Editor
3. Copie `.env.example` → `.env.local` e preencha URL + anon key
4. Crie um usuário admin em Authentication → Users

> O MVP persiste em **localStorage**. A migration e os clients Supabase estão prontos para a camada remota/Realtime na próxima iteração.

## Regras implementadas (BRD)

| RN | Comportamento |
|----|----------------|
| RN01–03 | Um jogador por campeonato; time único; bloqueio após início |
| RN04 | Times especiais bloqueados (lista editável em Config) |
| RN05–06 | 3 confrontos / grupo; 1 jogo por jogador na 1ª fase |
| RN07–08 | 3 vencedores + melhor perdedor (SG → GM → sorteio) |
| RN09 | Quartas e finais de grupo em partida única |
| RN10–12 | Final ida/volta; 3ª partida se empatar; pênaltis na 3ª |
| RN13–14 | Classificação, fases, ranking e histórico ao salvar resultado |

## Estrutura

```
src/
  app/(admin)/          Dashboard, jogadores, campeonatos, ranking, config
  components/tournament Jogos + chaveamento
  lib/tournament/       Engine puro (sorteio, avanço, ranking)
  lib/store/            Persistência local + ciclo de vida
supabase/migrations/    Schema Postgres + RLS + Realtime
```
