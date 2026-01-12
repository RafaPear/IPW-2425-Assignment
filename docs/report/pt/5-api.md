# Referência da API

Caminho base: http://localhost:3000 (Swagger em `/api-docs`). Os endpoints JSON encontram-se em `/api/...`; as páginas geradas no servidor estão em `/`.

![Foccacia Diagram](../../foccacia-diagram.png)

## Modelo de Autenticação

A aplicação utiliza **dois mecanismos complementares de autenticação**:

- **Sessões** (cookies): Criadas em `/logIn` com nome de utilizador e palavra-passe via passport-local. O cookie de sessão é **obrigatório para todos os pedidos autenticados** e é enviado automaticamente pelos navegadores.
- **Tokens Bearer**: As rotas de API JSON também requerem o cabeçalho `Authorization: Bearer <token>`. Os tokens são emitidos aquando da criação de utilizador via `POST /api/users`.
- **Rotas públicas**: Listagens de competições e equipas não requerem autenticação.

Para pedidos baseados em navegador (páginas HTML), o cookie de sessão é suficiente. Para acesso programático à API (scripts, aplicações móveis), inclua tanto a sessão (se disponível) como o token Bearer.

Consulte o Swagger em `/api-docs` para esquemas detalhados e exemplos de pedidos/respostas.

## Endpoints de API REST

### Competições (público)

- `GET /api/competitions` — lista todas as competições (em cache de football-data.org).
- `GET /api/competitions/:competitionCode/teams?season=YYYY` — equipas e jogadores de uma competição e época
  específicas.

### Utilizadores

- `POST /api/users` — cria conta de utilizador `{ username, password }`; devolve `{ username, token }`.
    - O token devolvido deve ser armazenado e utilizado no cabeçalho `Authorization: Bearer <token>` para chamadas de API.
    - Devolve **201 Created** em caso de sucesso, **400 Bad Request** se faltarem campos, **409 Conflict** se o utilizador já existir
- `DELETE /api/users` — elimina o utilizador autenticado (requer sessão e token bearer).
    - Devolve **204 No Content** em caso de sucesso, **401 Unauthorized** se não estiver autenticado

### Grupos (autenticado)

- `POST /api/groups` — cria um grupo: `{ name, description, competition, year }`; devolve o objeto do grupo criado.
    - Devolve **201 Created** em caso de sucesso, **400 Bad Request** se a validação falhar, **401 Unauthorized** se faltar o token
- `GET /api/groups` — lista todos os grupos pertencentes ao utilizador autenticado.
    - Devolve **200 OK**, **401 Unauthorized** se faltar o token
- `GET /api/groups/:groupId` — obtém detalhes de um grupo específico, incluindo os seus jogadores.
    - Devolve **200 OK**, **404 Not Found** se o grupo não existir ou não estiver autorizado, **401 Unauthorized** se faltar o token
- `PUT /api/groups/:groupId` — atualiza o nome ou descrição do grupo: `{ name?, description? }`.
    - Devolve **200 OK** em caso de sucesso, **400 Bad Request** se o groupId for inválido, **404 Not Found** se não for encontrado, **401 Unauthorized** se faltar o token
- `DELETE /api/groups/:groupId` — elimina um grupo e todas as atribuições de jogadores.
    - Devolve **204 No Content** em caso de sucesso, **404 Not Found** se o grupo não existir, **401 Unauthorized** se faltar o token

### Jogadores em Grupos (autenticado)

- `POST /api/groups/:groupId/:playerId` — adiciona um jogador a um grupo (valida se o jogador existe na competição/época).
    - Devolve **200 OK** em caso de sucesso, **404 Not Found** se jogador/grupo não for encontrado, **409 Conflict** se o jogador já estiver no grupo, **401 Unauthorized** se faltar o token
- `DELETE /api/groups/:groupId/:playerId` — remove um jogador de um grupo.
    - Devolve **200 OK** em caso de sucesso, **404 Not Found** se jogador/grupo não for encontrado, **401 Unauthorized** se faltar o token

## Códigos de Estado HTTP

A API utiliza códigos de estado HTTP padrão:

| Código | Significado              | Quando Utilizado                                                                     |
|--------|--------------------------|--------------------------------------------------------------------------------------|
| 200    | OK                       | GET, PUT ou operações de jogadores bem-sucedidas                                     |
| 201    | Created                  | Utilizador ou grupo criado com sucesso                                               |
| 204    | No Content               | Operação DELETE bem-sucedida                                                         |
| 400    | Bad Request              | Entrada inválida, campos obrigatórios em falta, parâmetros malformados               |
| 401    | Unauthorized             | Token Bearer Authorization em falta ou inválido                                      |
| 404    | Not Found                | Recurso não existe ou não pertence ao utilizador autenticado                         |
| 409    | Conflict                 | Recurso já existe (utilizador duplicado) ou violação de restrição (máx 11 jogadores) |
| 429    | Too Many Requests        | Limite de taxa excedido na API externa (football-data.org)                           |
| 500    | Internal Server Error    | Erro inesperado do servidor                                                          |

## Páginas Web (Rotas HTML)

A aplicação também fornece páginas HTML geradas no servidor:

- `GET /` — página inicial.
- `GET /logIn` — formulário de login.
- `POST /logIn` — autentica com nome de utilizador e palavra-passe; cria sessão.
- `POST /logout` — destrói a sessão.
- `GET /profile` — perfil do utilizador (requer sessão).
- `POST /profile/update-password` — altera a palavra-passe (requer sessão).
- `GET /competitions` — navega competições.
- `GET /groups` — gere grupos (requer sessão).
- `GET /groups/:groupId` — visualiza detalhes do grupo (requer sessão).

## Testes de API

O repositório inclui ficheiros de pedidos HTTP compatíveis com a extensão REST Client do Visual Studio Code para testar todos os endpoints de API. Os ficheiros estão organizados na pasta `docs/http/`:

- **docs/http/foccacia-api-requests.http** — Pedidos de teste abrangentes e consolidados para todas as operações de API:
    - Criação de utilizador e autenticação
    - Consultas de competições e equipas
    - Operações CRUD de grupo (criar, ler, atualizar, eliminar)
    - Gestão de jogadores em grupos
    - Organizados por secções com documentação clara
    - Inclui exemplos em português e inglês

- **docs/http/elatic-search-api-requests.http** — Pedidos específicos da base de dados para operações Elasticsearch (ao utilizar armazenamento DB)

Estes pedidos podem ser executados diretamente no VS Code utilizando a extensão REST Client, com suporte para variáveis de token Bearer e configuração baseada em ambiente.

## Exemplo de linha de comando (cURL)

```bash
# 1. Criar utilizador e capturar token
TOKEN=$(curl -s -X POST http://localhost:3000/api/users \
  -H 'Content-Type: application/json' \
  -d '{"username":"demo","password":"demo"}' | jq -r .token)

# 2. Fazer login via UI em http://localhost:3000/logIn para estabelecer cookie de sessão
#    (Este passo é necessário porque algumas rotas requerem sessão + token)

# 3. Criar um grupo
curl -X POST http://localhost:3000/api/groups \
  -H "Authorization: Bearer ${TOKEN}" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Melhor Onze","description":"Premier League 2024","competition":"PL","year":2024}'

# 4. Listar os seus grupos
curl -H "Authorization: Bearer ${TOKEN}" \
  http://localhost:3000/api/groups

# 5. Obter competições
curl http://localhost:3000/api/competitions

# 6. Adicionar um jogador ao seu grupo (requer ID de jogador dos dados de competição)
curl -X POST http://localhost:3000/api/groups/1/10 \
  -H "Authorization: Bearer ${TOKEN}"
```

## Referência da API Externa: football-data.org

A aplicação integra-se com a API football-data.org (v4) para obter dados de competições e equipas. Abaixo estão os principais endpoints utilizados:

| Nome                 | Descrição                                | URI                           | Filtros         |
|----------------------|------------------------------------------|-------------------------------|-----------------|
| Equipa               | Mostra uma equipa específica             | `/v4/teams/{id}`              | -               |
| Pessoa               | Lista uma pessoa específica              | `/v4/persons/{id}`            | -               |
| Competição / Equipas | Lista todas as equipas de uma competição | `/v4/competitions/{id}/teams` | `season={ANO}`  |
| Competição           | Lista uma competição específica          | `/v4/competitions/PL`         | -               |
| Competição           | Lista todas as competições disponíveis   | `/v4/competitions/`           | `areas={AREAS}` |

### Filtros

| Filtro | Tipo               | Descrição / Valores possíveis                  |
|--------|--------------------|------------------------------------------------|
| season | String `/yyyy/`    | O ano de início de uma época, ex: 2017 ou 2016 |
| areas  | String `/\d+,\d+/` | Lista de IDs de áreas separados por vírgulas   |

### Limitação de Taxa

A aplicação implementa um limite de 12 pedidos/minuto ao aceder à API football-data.org, com cache em memória para minimizar chamadas à API. O cache é automaticamente limpo entre execuções de testes.

### Configuração da Chave API

Para usar a API externa, defina a variável de ambiente `FOOTBALL_API_KEY` no seu ficheiro `.env` com um token válido de api.football-data.org.
