# Arquitetura

O site corre num servidor que recebe pedidos, aplica a lógica do domínio e acede a um dos modos de armazenamento
disponíveis (memória ou base de dados). As páginas são geradas no servidor e entregues prontas ao navegador.

![Foccacia Module Hierarchy](../../foccacia-module-hierarchy.png)

![Foccacia Request Path Example](../../foccacia-request-path-example.png)

## Componentes principais

- **Arranque do servidor** — [src/main/foccacia-server.mjs](../../../src/main/foccacia-server.mjs): carrega a
  configuração, seleciona o backend de dados e regista rotas e middlewares.
- **Gestão de sessão** — [src/main/web/auth/passport-config.mjs](../../../src/main/web/auth/passport-config.mjs): define
  a estratégia de autenticação e cria a sessão após login. As sessões duram 24 horas; os tokens são persistidos em
  cookies para acesso nos templates.
- **Lógica de negócio** — [src/main/Services/foccacia-logic.mjs](../../../src/main/Services/foccacia-logic.mjs): valida
  entradas, coordena o armazenamento e interage com a API externa de futebol. Toda a lógica de negócio é centralizada
  aqui.
- **Camada de dados** — [src/main/Data/foccacia-mem-data.mjs](../../../src/main/Data/foccacia-mem-data.mjs) (memória)
  e [src/main/Data/foccacia-db-data.mjs](../../../src/main/Data/foccacia-db-data.mjs) (Elasticsearch). Com `DATA=db`, os
  índices são criados automaticamente no arranque.
- **Dados de futebol** — [src/main/Data/foccacia-fapi-data.mjs](../../../src/main/Data/foccacia-fapi-data.mjs) recolhe
  competições e plantéis da api.football-data.org, com cache interna para respeitar o limite de 12 pedidos/minuto. O
  cache é limpo entre testes.

## Fluxo de um pedido HTTP

Um pedido típico passa por estas camadas:

1. **Pedido HTTP** — chega ao router Express (ex: `POST /api/groups`).
2. **Router** — [src/main/web/routes/groups.mjs](../../../src/main/web/routes/groups.mjs)
   ou [src/main/web/api/foccacia-routes.mjs](../../../src/main/web/api/foccacia-routes.mjs) encaminha para o
   controlador.
3. **Controlador Web** — [src/main/web/ui/foccacia-site.mjs](../../../src/main/web/ui/foccacia-site.mjs) (UI) ou handler
   de API extrai os parâmetros e chama o serviço.
4. **Camada de Serviço** — [src/main/Services/foccacia-logic.mjs](../../../src/main/Services/foccacia-logic.mjs) valida
   entradas e chama o fornecedor de dados ou API externa.
5. **Camada de Dados/API** — O fornecedor de dados (memória ou Elasticsearch) persiste ou recupera dados; o cliente da
   API de futebol obtém dados de equipas/jogadores.
6. **Resposta** — O serviço devolve dados; o controlador renderiza (template Handlebars) ou devolve JSON; Express envia
   para o cliente.

## Gestão de Erros

Os erros estão centralizados em [src/main/error/foccacia-error.mjs](../../../src/main/error/foccacia-error.mjs). O
sistema lança erros tipados (BadRequest, NotFound, Conflict, etc.) com códigos de estado HTTP e contexto opcional. Um
middleware captura estes erros e envia respostas JSON apropriadas.

## Vistas e ficheiros estáticos

- Vistas e layouts encontram-se em [views](../../../views).
- Ficheiros estáticos (CSS, JS, imagens) encontram-se em [public](../../../public).

## Operação

- Documentação Swagger disponível em `/api-docs` (fonte: [docs/foccacia-api-spec.yaml](../../foccacia-api-spec.yaml)).
- Logs de execução guardados em `./logs/foccacia-<timestamp>.log`.
- Em modo `DATA=db`, o servidor valida a disponibilidade do Elasticsearch; caso falhe, reverte para memória para
  garantir continuidade do serviço.
