# API

Explicação breve para quem não programa: a aplicação tem páginas web normais e, em paralelo, um conjunto pequeno de endereços que devolvem dados em formato JSON (para automatizar tarefas). A documentação interativa está em `/api-docs`.

## Como é feita a autenticação
- As páginas usam sessão depois de fazer login em `/logIn`.
- Nas chamadas JSON, além da sessão, as rotas pedem que o cabeçalho `Authorization` traga `Bearer <token>` (o token é dado quando se cria o utilizador).

## Endereços principais

### Competições (não requer login)
- `GET /api/competitions` — devolve a lista de competições.
- `GET /api/competitions/:competitionCode/teams?season=YYYY` — devolve equipas e jogadores dessa época.

# API

A aplicacao disponibiliza paginas geradas no servidor e um conjunto restrito de endpoints JSON. A documentacao interativa esta acessivel em `/api-docs`.

## Autenticacao
- Páginas web: sessao criada apos login em `/logIn`.
- Endpoints JSON: requerem sessao ativa e cabecalho `Authorization: Bearer <token>` atribuido na criacao do utilizador.

## Endpoints principais

### Competicoes (publico)
- `GET /api/competitions` — lista de competicoes.
- `GET /api/competitions/:competitionCode/teams?season=YYYY` — equipas e jogadores da epoca indicada.

### Utilizadores
- `POST /api/users` — cria conta e devolve `{ username, token }`.
- `DELETE /api/users` — remove o utilizador autenticado.

### Grupos (requere sessao e token)
- `POST /api/groups` — cria grupo com nome, descricao, competicao e ano.
- `GET /api/groups` — devolve grupos do utilizador.
- `GET /api/groups/:groupId` — detalhe de um grupo.
- `PUT /api/groups/:groupId` — atualiza nome ou descricao.
- `DELETE /api/groups/:groupId` — elimina o grupo.

### Jogadores em grupos (requere sessao e token)
- `POST /api/groups/:groupId/:playerId` — adiciona jogador validando competicao/ano.
- `DELETE /api/groups/:groupId/:playerId` — remove jogador.

## Exemplo por linha de comando
1. Criar utilizador e recolher token:
```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/users \
  -H 'Content-Type: application/json' \
  -d '{"username":"demo","password":"demo"}' | jq -r .token)
```
2. Efetuar login em `/logIn` para obter a sessao.
3. Criar grupo:
```bash
curl -X POST http://localhost:3000/api/groups \
  -H "Authorization: Bearer ${TOKEN}" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Melhor Onze","description":"PL 2024","competition":"PL","year":2024}'
```
