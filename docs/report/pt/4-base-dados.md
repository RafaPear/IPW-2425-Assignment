# Design da Base de Dados

## Índices Elasticsearch

### Índice de Utilizadores

Armazena informações de conta de utilizador.

```json
{
  "username": "joao_silva",
  "token": "token_unico",
  "password": "palavra_passe_encriptada",
  "groupAmount": 2
}
```

Campos:
- `username` - Nome único de utilizador (keyword)
- `token` - Token de sessão (keyword)
- `password` - Palavra-passe encriptada (text)
- `groupAmount` - Número de grupos criados (integer)

````markdown
# Design da Base de Dados

Pensado para quem não é da área: os dados podem ficar apenas em memória (mais simples) ou em Elasticsearch (para não se perderem ao desligar o servidor).

## Modos de armazenamento
- **Memória (`DATA=mem`, por omissão)**: rápido para testes locais; os dados desaparecem quando o servidor pára.
- **Elasticsearch (`DATA=db`)**: usa o servidor incluído (`./startdb.sh`). No arranque, o servidor confirma a ligação; se falhar, muda automaticamente para memória.

## Estrutura em Elasticsearch
Quando `DATA=db`, criam-se dois índices: `users` e `groups`.

### Índice `users`
Documento exemplo:
```json
{
  "username": "joao_silva",
  "token": "token_unico",
  "password": "palavra_passe_encriptada",
  "groupAmount": 2
}
```
Campos principais:
- `username` (keyword) — nome único.
- `token` (keyword) — token associado ao utilizador.
- `password` (keyword) — password tal como recebida.
- `groupAmount` (integer) — total de grupos criados.

### Índice `groups`
Documento exemplo:
```json
{
  "token": "token_utilizador",
  "id": 1,
  "name": "Equipa A",
  "description": "Equipa de futebol",
  "competition": "PL",
  "year": 2025,
  "players": [
    { "id": 3189, "name": "Jogador", "teamId": 100, "teamName": "Team", "position": "Forward", "nationality": "PT", "age": 25 }
  ]
}
```
Campos principais:
- `token` (keyword) — identifica o dono do grupo.
- `id` (integer) — identificador sequencial por utilizador.
- `name`, `description` (text) — nome e descrição do grupo.
- `competition` (keyword) — código da competição (ex.: PL).
- `year` (integer) — época do grupo.
- `players` (object, `enabled: false`) — lista guardada tal como recebida (não indexada para pesquisa avançada).

## Notas operacionais
- Índices `users` e `groups` criados automaticamente no arranque em modo `DATA=db`.
- Escritas usam `refresh=wait_for` para ficar pesquisável de imediato.
- Apagar um índice remove os dados; ao reiniciar, o índice é recriado vazio.

````
