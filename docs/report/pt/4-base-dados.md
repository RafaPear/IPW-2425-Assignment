# Design da Base de Dados

Os dados podem residir em memória (por defeito, efémero) ou em Elasticsearch (persistente). Esta secção descreve o modelo Elasticsearch utilizado quando `DATA=db`.

## Índices Elasticsearch

### Índice `users`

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

- `username` (keyword) — identificador único.
- `token` (keyword) — token emitido ao utilizador.
- `password` (keyword) — palavra-passe armazenada (texto simples neste trabalho).
- `groupAmount` (integer) — número de grupos criados.

### Índice `groups`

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
    { "id": 123, "name": "João Silva", "teamId": 10, "teamName": "Demo FC", "position": "Forward", "nationality": "PT", "age": 25 }
  ]
}
```

Campos principais:

- `token` (keyword) — token do proprietário.
- `id` (integer) — identificador incremental por utilizador.
- `name`, `description` (text) — metadados do grupo.
- `competition` (keyword) — código da competição (por exemplo, PL).
- `year` (integer) — época.
- `players` (object, `enabled: false`) — payload armazenado mas não indexado (indexação desactivada).

## Modos da camada de dados

- **Em memória (`DATA=mem`, por defeito)**: adequado para desenvolvimento local e testes; os dados são perdidos no reinício.
- **Elasticsearch (`DATA=db`)**: requer `DB_HOST` (utilize o `./startdb.sh` incluído). No arranque, [src/main/foccacia-server.mjs](../../../src/main/foccacia-server.mjs) verifica a saúde de `DB_HOST` e cria automaticamente `users` e `groups`. A falha em alcançar o Elasticsearch desencadeia uma reversão para memória.

## Notas operacionais

- As escritas utilizam `refresh=wait_for` para que os novos documentos sejam imediatamente pesquisáveis.
- Não existem migrações; eliminar um índice remove os seus dados. No reinício, os índices são recriados vazios.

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

Estas estruturas garantem consistência entre as implementações da camada de dados e facilitam a mudança entre os modos
de armazenamento em memória e base de dados.
