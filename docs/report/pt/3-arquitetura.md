# Arquitetura

Explicação em linguagem simples: o site corre num servidor que recebe pedidos, decide o que fazer (regras do domínio) e vai buscar ou guardar informação num dos dois modos possíveis (memória ou base de dados). As páginas são geradas no servidor e enviadas prontas para o navegador.

## Peças principais

## Exemplo de pedido
1. O utilizador carrega num botão para adicionar um jogador ao seu grupo.
2. O servidor verifica se a sessão está ativa e identifica o grupo.
3. Vai buscar os dados da competição, encontra o jogador e confirma que cabe no grupo.
4. Guarda a alteração (em memória ou na base de dados) e devolve uma resposta de sucesso.

## Páginas e ficheiros estáticos

## Notas de operação
# Arquitetura

Visão de alto nível: o servidor HTTP recebe pedidos, aplica a lógica de domínio e consulta o armazenamento configurado (memória ou Elasticsearch). As páginas são renderizadas no servidor e entregues prontas ao cliente.

## Componentes nucleares
- **Arranque do servidor** — [src/main/foccacia-server.mjs](src/main/foccacia-server.mjs): carrega configuração, seleciona o backend de dados e regista rotas e middlewares.
- **Gestão de sessão** — [src/main/web/auth/passport-config.mjs](src/main/web/auth/passport-config.mjs): define estratégia de autenticação e criação de sessão após login.
- **Lógica de negócio** — [src/main/Services/foccacia-logic.mjs](src/main/Services/foccacia-logic.mjs): valida entradas, coordena o armazenamento e a API externa de futebol.
- **Camada de dados** — [src/main/Data/foccacia-mem-data.mjs](src/main/Data/foccacia-mem-data.mjs) (memória) e [src/main/Data/foccacia-db-data.mjs](src/main/Data/foccacia-db-data.mjs) (Elasticsearch). Com `DATA=db`, os índices são criados automaticamente no arranque.
- **Dados de futebol** — [src/main/Data/foccacia-fapi-data.mjs](src/main/Data/foccacia-fapi-data.mjs) recolhe competições e plantéis da api.football-data.org com cache interna para respeitar o limite de 12 pedidos/minuto.
- **API e vistas** — [src/main/web/api/foccacia-routes.mjs](src/main/web/api/foccacia-routes.mjs) responde em JSON; [src/main/web/routes](src/main/web/routes) define rotas de página e API; [src/main/web/ui](src/main/web/ui) prepara dados para as vistas.
- **Utilitários e erros** — [src/main/utils/foccacia-utils.mjs](src/main/utils/foccacia-utils.mjs) e [src/main/error/foccacia-error.mjs](src/main/error/foccacia-error.mjs) centralizam validação e mensagens.

## Fluxo exemplificativo
1. O utilizador solicita adicionar um jogador a um grupo.
2. O servidor confirma sessão válida e localiza o grupo do utilizador.
3. Obtém dados da competição e verifica a consistência (competição/ano e limites do grupo).
4. Persiste a atualização (memória ou Elasticsearch) e responde com sucesso.

## Vistas e assets
- Vistas e layouts em [views](views); assets estáticos (CSS/JS/imagens) em [public](public).

## Operação
- Documentação Swagger em `/api-docs` (fonte: [docs/foccacia-api-spec.yaml](docs/foccacia-api-spec.yaml)).
- Registos de execução em `./logs/foccacia-<timestamp>.log`.
- Em modo `DATA=db`, o servidor valida a disponibilidade de Elasticsearch; caso falhe, reverte para o modo em memória para garantir continuidade de serviço.
