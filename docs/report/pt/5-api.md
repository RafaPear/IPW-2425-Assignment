# API

Explicação breve para quem não programa: a aplicação tem páginas web normais e, em paralelo, um conjunto pequeno de endereços que devolvem dados em formato JSON (para automatizar tarefas). A documentação interativa está em `/api-docs`.

## Como é feita a autenticação
- As páginas usam sessão depois de fazer login em `/logIn`.
- Nas chamadas JSON, além da sessão, as rotas pedem que o cabeçalho `Authorization` traga `Bearer <token>` (o token é dado quando se cria o utilizador).

## Endereços principais

### Competições (não requer login)
- `GET /api/competitions` — devolve a lista de competições.
- `GET /api/competitions/:competitionCode/teams?season=YYYY` — devolve equipas e jogadores dessa época.

### Utilizadores
- `POST /api/users` — cria conta e devolve token `{ username, token }`.
- `DELETE /api/users` — elimina o utilizador autenticado.

### Grupos (precisa de login e token)
- `POST /api/groups` — cria grupo com nome, descrição, competição e ano.
- `GET /api/groups` — lista os grupos do utilizador.
- `GET /api/groups/:groupId` — mostra detalhes de um grupo.
- `PUT /api/groups/:groupId` — altera nome ou descrição.
- `DELETE /api/groups/:groupId` — apaga o grupo.

### Jogadores nos grupos (precisa de login e token)
- `POST /api/groups/:groupId/:playerId` — adiciona um jogador (confirmando que pertence à competição e ano do grupo).
- `DELETE /api/groups/:groupId/:playerId` — remove o jogador.

## Se quiser testar por linha de comando
1. Criar utilizador e guardar o token:
```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/users \
  -H 'Content-Type: application/json' \
  -d '{"username":"demo","password":"demo"}' | jq -r .token)
```
2. Faça login na página `/logIn` para obter a sessão.
3. Criar um grupo:
```bash
curl -X POST http://localhost:3000/api/groups \
  -H "Authorization: Bearer ${TOKEN}" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Melhor Onze","description":"PL 2024","competition":"PL","year":2024}'
```
