# Arquitetura

O site corre num servidor que recebe pedidos, aplica a lógica do domínio e acede a um dos modos de armazenamento disponíveis (memória ou base de dados). As páginas são geradas no servidor e entregues prontas ao navegador.

## Componentes principais

- **Arranque do servidor** — [src/main/foccacia-server.mjs](src/main/foccacia-server.mjs): carrega a configuração, seleciona o backend de dados e regista rotas e middlewares.
- **Gestão de sessão** — [src/main/web/auth/passport-config.mjs](src/main/web/auth/passport-config.mjs): define a estratégia de autenticação e cria a sessão após login.
- **Lógica de negócio** — [src/main/Services/foccacia-logic.mjs](src/main/Services/foccacia-logic.mjs): valida entradas, coordena o armazenamento e interage com a API externa de futebol.
- **Camada de dados** — [src/main/Data/foccacia-mem-data.mjs](src/main/Data/foccacia-mem-data.mjs) (memória) e [src/main/Data/foccacia-db-data.mjs](src/main/Data/foccacia-db-data.mjs) (Elasticsearch). Com `DATA=db`, os índices são criados automaticamente no arranque.
- **Dados de futebol** — [src/main/Data/foccacia-fapi-data.mjs](src/main/Data/foccacia-fapi-data.mjs) recolhe competições e plantéis da api.football-data.org, com cache interna para respeitar o limite de 12 pedidos/minuto.
- **API e vistas** — [src/main/web/api/foccacia-routes.mjs](src/main/web/api/foccacia-routes.mjs) responde em JSON; [src/main/web/routes](src/main/web/routes) define rotas de página e API; [src/main/web/ui](src/main/web/ui) prepara dados para as vistas.
- **Utilitários e gestão de erros** — [src/main/utils/foccacia-utils.mjs](src/main/utils/foccacia-utils.mjs) e [src/main/error/foccacia-error.mjs](src/main/error/foccacia-error.mjs) centralizam validação e mensagens de erro.

## Fluxo exemplificativo de um pedido

1. O utilizador solicita a adição de um jogador a um grupo.
2. O servidor verifica se a sessão é válida e identifica o grupo do utilizador.
3. Obtém os dados da competição, encontra o jogador e confirma que o grupo suporta a adição.
4. Persiste a alteração (em memória ou Elasticsearch) e responde com sucesso.

## Vistas e ficheiros estáticos

- Vistas e layouts encontram-se em [views](views).
- Ficheiros estáticos (CSS, JS, imagens) encontram-se em [public](public).

## Operação

- Documentação Swagger disponível em `/api-docs` (fonte: [docs/foccacia-api-spec.yaml](docs/foccacia-api-spec.yaml)).
- Logs de execução guardados em `./logs/foccacia-<timestamp>.log`.
- Em modo `DATA=db`, o servidor valida a disponibilidade do Elasticsearch; caso falhe, reverte para memória para garantir continuidade do serviço.
