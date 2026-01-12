# API

A aplicação disponibiliza páginas web e, em paralelo, um conjunto reduzido de endpoints que devolvem dados em formato JSON, destinados à automatização de tarefas. A documentação interativa encontra-se disponível em `/api-docs`.

## Autenticação
- Páginas web: utilizam sessão após autenticação em `/logIn`.
- Endpoints JSON: para além de uma sessão ativa, requerem o cabeçalho `Authorization` com o valor `Bearer <token>` (o token é atribuído aquando da criação do utilizador).

## Endpoints principais

### Competições (não requerem login)
- `GET /api/competitions` — devolve a lista de competições.
- `GET /api/competitions/:competitionCode/teams?season=YYYY` — devolve as equipas e jogadores da época indicada.

### Utilizadores
- `POST /api/users` — cria um utilizador e devolve `{ username, token }`.
- `DELETE /api/users` — remove o utilizador autenticado.

### Grupos (requerem sessão e token)
- `POST /api/groups` — cria um grupo com nome, descrição, competição e ano.
- `GET /api/groups` — devolve os grupos do utilizador.
- `GET /api/groups/:groupId` — devolve o detalhe de um grupo.
- `PUT /api/groups/:groupId` — atualiza o nome ou a descrição do grupo.
- `DELETE /api/groups/:groupId` — elimina o grupo.

### Jogadores em grupos (requerem sessão e token)
- `POST /api/groups/:groupId/:playerId` — adiciona um jogador, validando competição e ano.
- `DELETE /api/groups/:groupId/:playerId` — remove um jogador do grupo.
