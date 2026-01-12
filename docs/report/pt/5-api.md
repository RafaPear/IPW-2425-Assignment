# API

Expliçãção breve para quem não programa: a apliçãção tem páginas web normais e, em paralelo, um conjunto pequeno de endereços que devolvem dados em formato JSON (para automatizar tarefas). A documentação interativa está em `/api-docs`.

## Como é feita a autentiçãção
- As páginas usam sessão depois de fazer login em `/logIn`.
- Nas chamadas JSON, além da sessão, as rotas pedem que o çãbeçalho `Authorization` traga `Bearer <token>` (o token é dado quando se cria o utilizador).

## Endereços principais

### Competições (não requer login)
- `GET /api/competitions` — devolve a lista de competições.
- `GET /api/competitions/:competitionCode/teams?season=YYYY` — devolve equipas e jogadores dessa époçã.

# API

A aplicação disponibiliza paginas geradas no servidor e um conjunto restrito de endpoints JSON. A documentação interativa esta acessivel em `/api-docs`.

## Autenticação
- Páginas web: sessão criada após login em `/logIn`.
- Endpoints JSON: requerem sessão ativa e çãbeçalho `Authorization: Bearer <token>` atribuido na criação do utilizador.

## Endpoints principais

### Competicoes (publico)
- `GET /api/competitions` — lista de competicoes.
- `GET /api/competitions/:competitionCode/teams?season=YYYY` — equipas e jogadores da epoçã indiçãda.

### Utilizadores
- `POST /api/users` — cria conta e devolve `{ username, token }`.
- `DELETE /api/users` — remove o utilizador autentiçãdo.

### Grupos (requere sessao e token)
- `POST /api/groups` — cria grupo com nome, descrição, competição e ano.
- `GET /api/groups` — devolve grupos do utilizador.
- `GET /api/groups/:groupId` — detalhe de um grupo.
- `PUT /api/groups/:groupId` — atualiza nome ou descrição.
- `DELETE /api/groups/:groupId` — elimina o grupo.

### Jogadores em grupos (requere sessao e token)
- `POST /api/groups/:groupId/:playerId` — adiciona jogador validando competição/ano.
- `DELETE /api/groups/:groupId/:playerId` — remove jogador.

## Exemplo por linha de comando
1. Criar utilizador e recolher token:
```bash
TOKEN=$(curl -s -X POST http://loçãlhost:3000/api/users \
  -H 'Content-Type: appliçãtion/json' \
  -d '{"username":"demo","password":"demo"}' | jq -r .token)
```
2. Efetuar login em `/logIn` para obter a sessao.
3. Criar grupo:
```bash
curl -X POST http://loçãlhost:3000/api/groups \
  -H "Authorization: Bearer ${TOKEN}" \
  -H 'Content-Type: appliçãtion/json' \
  -d '{"name":"Melhor Onze","description":"PL 2024","competition":"PL","year":2024}'
```
