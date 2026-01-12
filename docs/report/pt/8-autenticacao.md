# Autenticação e Autorização

## Visão Geral

O sistema utiliza **autenticação dupla**:

- **Baseada em sessão** (para páginas web): Login com nome de utilizador + palavra-passe cria um cookie de sessão com 24
  horas
- **Baseada em token** (para APIs): Tokens Bearer para acesso programático

Isto permite tanto navegação web interativa como automação de APIs.

## Autenticação Baseada em Sessão (Páginas Web)

### Fluxo de Login

1. Utilizador navega para `GET /logIn` para ver o formulário de login
2. Submete credenciais via `POST /logIn` com `{ username, password }`
3. A estratégia passport-local valida credenciais via `services.verifyUser()`
4. Em caso de sucesso, a sessão Express é criada e armazenada num cookie (24 horas)
5. Utilizador é redirecionado para o painel/página inicial

### Persistência de Sessão

- O cookie de sessão é enviado automaticamente pelos navegadores em todos os pedidos
- Armazenado em memória por express-session (perdido no reinício)
- Duração: 24 horas desde o login
- Nome do cookie: `connect.sid` (padrão Express)

### Rotas Protegidas

Rotas como `GET /profile`, `GET /groups`, e `PUT /api/groups/:id` requerem:

- Cookie de sessão válido do middleware `passport.session()`
- O utilizador autenticado está disponível como `req.user`

### Logout

`POST /logout` destrói o cookie de sessão, limpando a autenticação.

## Autenticação Baseada em Token (APIs)

### Emissão de Token

Ao criar um utilizador via `POST /api/users`:

**Pedido:**

```json
{ 
  "username": "alice", 
  "password": "secret" 
}
```

**Resposta:**

```json
{ 
  "username": "alice", 
  "token": "uuid-string-here" 
}
```

O token é um UUID aleatório gerado no servidor e armazenado na base de dados.

### Utilização de Token

Inclua o token no cabeçalho `Authorization` para chamadas de API:

```bash
curl -H "Authorization: Bearer <token>" \
  http://localhost:3000/api/groups
```

### Validação de Token

O middleware `userAuthMiddleware` (
em [src/main/foccacia-server-utils.mjs](../../../src/main/foccacia-server-utils.mjs)):

1. Extrai o token do cabeçalho `Authorization: Bearer <token>`
2. Chama `services.getUserByToken(token)` para verificar se o token existe
3. Se válido, permite o pedido; caso contrário, devolve 401 Não Autorizado

## Requisito Combinado para APIs Protegidas

Algumas rotas como `PUT /api/groups/:id` requerem **AMBOS**:

- Um cookie de sessão válido (ao fazer login em `/logIn`)
- Um token Bearer válido no cabeçalho `Authorization`

Este requisito duplo garante:

- Navegadores podem usar a UI (sessão é suficiente)
- Clientes de API podem usar o token (token é suficiente)
- Segurança adicional para operações sensíveis (ambos necessários)

## Detalhes de Implementação

### Gestão de Sessão

- Framework: [express-session](https://github.com/expressjs/session)
- Armazenamento: Em memória (padrão; configurável)
- Serialização: Utilizador é serializado por token (`passport.serializeUser`)
- Desserialização: Token é procurado para restaurar objeto de utilizador

### Gestão de Token

- Geração: `crypto.randomUUID()`
- Armazenamento: No índice `users` (memória ou Elasticsearch)
- Procura: Via `data.getUserByToken(token)`

### Tratamento de Palavra-passe

- Palavras-passe de utilizador são armazenadas em texto simples (sem hash na implementação atual)
- **Aviso**: Em produção, as palavras-passe devem ser hasheadas (bcrypt, argon2)

## Considerações de Segurança

### Implementação Atual

- Palavras-passe armazenadas em texto simples ❌
- Sessões duram 24 horas ✓
- Tokens Bearer são UUIDs aleatórios ✓
- HTTPS não é forçado em desenvolvimento ❌

### Recomendações para Produção

1. Hashear palavras-passe com bcrypt ou argon2
2. Usar HTTPS/TLS para todas as comunicações
3. Implementar expiração de token (ex: 30 dias)
4. Adicionar mecanismo de token de atualização
5. Rate-limit em tentativas de login
6. Adicionar proteção CSRF para submissões de formulário
7. Validar token Bearer em todos os pedidos protegidos

## Gestão de Perfil e Palavra-passe

### Ver Perfil

`GET /profile` (requer sessão):

- Devolve página de perfil do utilizador com nome de utilizador atual
- Mostra opção para mudar palavra-passe

### Mudar Palavra-passe

`POST /profile/update-password` (requer sessão):

```bash
curl -X POST http://localhost:3000/profile/update-password \
  -d '{ "oldPassword": "old", "newPassword": "new" }'
```

Valida:

- Palavra-passe atual corresponde antes de permitir mudança
- Nova palavra-passe não está vazia

## Códigos de Erro

### Erros de Autenticação

- `401 Não Autorizado` — Token em falta ou inválido em rotas de API
- `403 Proibido` — Permissões insuficientes ou sessão inválida
- `400 Pedido Inválido` — Nome de utilizador/palavra-passe em falta no login

### Erros de Token

Causas comuns:

- Token não incluído: `curl ... http://localhost:3000/api/groups` (cabeçalho em falta)
- Formato de token errado: `Bearer <token>` é o formato correto (não apenas o token)
- Token expirado: O servidor de API não tem expiração de token integrada; tokens são válidos indefinidamente
- Utilizador eliminado: Token torna-se inválido se a conta de utilizador for eliminada

