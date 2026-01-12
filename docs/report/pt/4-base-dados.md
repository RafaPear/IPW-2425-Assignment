# Design da Base de Dados

## Índices Elasticsearch

### Índice de Utilizadores

Armazena informações de conta de utilizador.

```json
{
  "username": "joao_silva",
  "token": "token_unico",
  "password": "palavra_passe_em_texto",
  "groupAmount": 2
}
```

Campos:
- `username` - Nome único de utilizador (keyword)
- `token` - Token de sessão (keyword)
- `password` - Palavra-passe armazenada (texto simples neste trabalho) (text)
- `groupAmount` - Número de grupos criados (integer)

# Design da Base de Dados

Pensado para quem não é da área: os dados podem ficar apenas em memória (mais simples) ou em Elasticsearch (para não se perderem ao desligar o servidor).

## Modos de armazenamento
- **Memória (`DATA=mem`, por omissão)**: rápido para testes locais; os dados desaparecem quando o servidor pára.
- **Elasticsearch (`DATA=db`)**: usa o servidor incluído (`./startdb.sh`). No arranque, o servidor confirma a ligação; se falhar, muda automaticamente para memória.

## Estrutura em Elasticsearch
Quando `DATA=db`, criam-se dois índices: `users` e `groups`.

### Índice `users`
# Design da Base de Dados

Os dados podem residir em memoria (opcao por omissao para desenvolvimento) ou em Elasticsearch (persistencia). Esta secao descreve o modelo usado quando `DATA=db`.

## Modos de armazenamento
- **Memoria (`DATA=mem`)**: adequado a desenvolvimento rapido; os dados sao descartados ao terminar o servidor.
- **Elasticsearch (`DATA=db`)**: utiliza o servidor incluido (`./startdb.sh`). O arranque valida a ligacao e, em caso de falha, recua para o modo em memoria para manter disponibilidade.

## Estrutura dos indices Elasticsearch
Quando `DATA=db`, sao criados dois indices: `users` e `groups`.

### Indice `users`
Documento ilustrativo:
```json
{
  "username": "joao_silva",
  "token": "token_unico",
  "password": "palavra_passe_em_texto",
  "groupAmount": 2
}
```
Campos principais:
- `username` (keyword) — identificador único do utilizador.
- `token` (keyword) — token atribuído ao utilizador.
- `password` (keyword) — password armazenada (texto simples neste trabalho).
- `groupAmount` (integer) — número de grupos criados.

### Indice `groups`
Documento ilustrativo:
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
- `token` (keyword) — referencia o proprietario do grupo.
- `id` (integer) — identificador sequencial por utilizador.
- `name`, `description` (text) — nome e descricao do grupo.
- `competition` (keyword) — codigo da competicao (por exemplo, PL).
- `year` (integer) — epoca desportiva do grupo.
- `players` (object, `enabled: false`) — lista de jogadores armazenada sem indexacao.

## Notas operacionais
- Os indices `users` e `groups` sao criados automaticamente no arranque em modo `DATA=db`.
- As escritas utilizam `refresh=wait_for` para disponibilizar de imediato os documentos para leitura.
- A eliminacao de um indice remove os dados; ao reiniciar, o indice e recriado vazio.

## Definições de Estruturas de Dados

A aplicação utiliza estruturas de dados consistentes em ambos os modos de armazenamento (memória e Elasticsearch).

### Estrutura de Dados de Utilizador
```
{
    username: "string",       // Identificador único do utilizador
    password: "string",       // Palavra-passe do utilizador (texto simples neste trabalho)
    token: "string",          // Identificador universalmente único (formato UUID)
    groupAmount: 0            // Número de grupos associados ao utilizador
}
```

### Estrutura de Dados de Jogador
```
{
    id: 0,                    // Identificador único do jogador
    name: "string",           // Nome completo do jogador
    teamId: 0,                // Identificador da equipa associada
    teamName: "string",       // Nome da equipa
    position: "string",       // Posição do jogador (ex: Avançado, Médio)
    nationality: "string",    // Nacionalidade do jogador
    age: 0                    // Idade do jogador
}
```

### Estrutura de Dados de Grupo
```
{
    token: "string",          // Token do utilizador associado ao grupo (proprietário)
    id: 0,                    // Identificador único do grupo (incremental por utilizador)
    name: "string",           // Nome do grupo
    description: "string",    // Descrição do grupo
    competition: "string",    // ID da competição associada ao grupo (ex: "PL")
    year: 0,                  // Ano da época da competição
    players: []               // Array de Estruturas de Dados de Jogador
}
```

Estas estruturas garantem consistência entre as implementações da camada de dados e facilitam a mudança entre os modos de armazenamento em memória e base de dados.
