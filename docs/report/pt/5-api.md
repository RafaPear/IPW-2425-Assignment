# API

Explicação breve para quem não programa: a aplicação tem páginas web normais e, em paralelo, um conjunto pequeno de endereços que devolvem dados em formato JSON (para automatizar tarefas). A documentação interativa está em `/api-docs`.

![Foccacia Diagram](../../foccacia-diagram.png)

## Modelo de autenticação

A aplicação utiliza **dois mecanismos complementares de autenticação**:

- **Sessões** (cookies): Criadas em `/logIn` com nome de utilizador e palavra-passe via passport-local. O cookie de sessão é **obrigatório para todos os pedidos autenticados** e é enviado automaticamente pelos navegadores.
- **Tokens Bearer**: As rotas de API JSON também requerem o cabeçalho `Authorization: Bearer <token>`, emitido na criação do utilizador.
- **Rotas públicas**: Listagens de competições e equipas não requerem autenticação.

Para pedidos baseados em navegador (páginas HTML), o cookie de sessão é suficiente. Para acesso programático à API (scripts, aplicações móveis), inclua tanto a sessão (se disponível) como o token Bearer.

Consulte o Swagger em `/api-docs` para esquemas detalhados e exemplos de pedidos/respostas.

## Endpoints de API REST

### Competições (público)
- `GET /api/competitions` — lista todas as competições (em cache de football-data.org).
- `GET /api/competitions/:competitionCode/teams?season=YYYY` — equipas e jogadores de uma competição e época específicas.

### Utilizadores
- `POST /api/users` — cria conta de utilizador `{ username, password }`; devolve `{ username, token }`.
  - O token devolvido deve ser armazenado e utilizado no cabeçalho `Authorization: Bearer <token>` para chamadas de API.
- `DELETE /api/users` — remove o utilizador autenticado (requer sessão e token bearer).

### Grupos (autenticado)
- `POST /api/groups` — cria um grupo: `{ name, description, competition, year }`; devolve o objeto do grupo criado.
- `GET /api/groups` — lista todos os grupos do utilizador autenticado.
- `GET /api/groups/:groupId` — obtém detalhes de um grupo específico, incluindo os seus jogadores.
- `PUT /api/groups/:groupId` — atualiza o nome ou descrição do grupo: `{ name?, description? }`.
- `DELETE /api/groups/:groupId` — elimina um grupo e todas as atribuições de jogadores.

### Jogadores em Grupos (autenticado)
- `POST /api/groups/:groupId/:playerId` — adiciona um jogador a um grupo (valida se o jogador existe na competição/época).
- `DELETE /api/groups/:groupId/:playerId` — remove um jogador de um grupo.

## Páginas Web (Rotas HTML)

A aplicação também fornece páginas HTML geradas no servidor:

- `GET /` — página inicial.
- `GET /logIn` — formulário de login.
- `POST /logIn` — autentica com nome de utilizador e palavra-passe; cria sessão.
- `POST /logout` — destroi a sessão.
- `GET /profile` — perfil do utilizador (requer sessão).
- `POST /profile/update-password` — muda a palavra-passe (requer sessão).
- `GET /competitions` — navega competições.
- `GET /groups` — gere grupos (requer sessão).
- `GET /groups/:groupId` — vê detalhes do grupo (requer sessão).

## Exemplo de linha de comando (curl)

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

| Nome | Descrição | URI | Filtros |
|------|-----------|-----|---------|
| Equipa | Mostra uma equipa específica | `/v4/teams/{id}` | - |
| Pessoa | Lista uma pessoa específica | `/v4/persons/{id}` | - |
| Competição / Equipas | Lista todas as equipas de uma competição | `/v4/competitions/{id}/teams` | `season={ANO}` |
| Competição | Lista uma competição específica | `/v4/competitions/PL` | - |
| Competição | Lista todas as competições disponíveis | `/v4/competitions/` | `areas={AREAS}` |

### Filtros

| Filtro | Tipo | Descrição / Valores possíveis |
|--------|------|-------------------------------|
| season | String `/yyyy/` | O ano de início de uma época, ex: 2017 ou 2016 |
| areas | String `/\d+,\d+/` | Lista de IDs de áreas separados por vírgulas |

### Limitação de Taxa

A aplicação implementa um limite de 12 pedidos/minuto ao aceder à API football-data.org, com cache em memória para minimizar chamadas à API. O cache é automaticamente limpo entre execuções de testes.

### Configuração da Chave API

Para usar a API externa, defina a variável de ambiente `FOOTBALL_API_KEY` no seu ficheiro `.env` com um token válido de api.football-data.org.
