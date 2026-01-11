# Arquitetura

Explicação em linguagem simples: o site corre num servidor que recebe pedidos, decide o que fazer (regras do domínio) e vai buscar ou guardar informação num dos dois modos possíveis (memória ou base de dados). As páginas são geradas no servidor e enviadas prontas para o navegador.

## Peças principais
- **Arranque do servidor** — [src/main/foccacia-server.mjs](src/main/foccacia-server.mjs): lê as configurações, escolhe onde guardar dados (memória ou Elasticsearch) e liga as rotas.
- **Sessões e login** — [src/main/web/auth/passport-config.mjs](src/main/web/auth/passport-config.mjs): cria a sessão do utilizador depois do login.
- **Regras de negócio** — [src/main/Services/foccacia-logic.mjs](src/main/Services/foccacia-logic.mjs): valida dados e coordena os pedidos ao armazenamento e à API de futebol.
- **Dados** — [src/main/Data/foccacia-mem-data.mjs](src/main/Data/foccacia-mem-data.mjs) (guarda em memória) e [src/main/Data/foccacia-db-data.mjs](src/main/Data/foccacia-db-data.mjs) (guarda na base de dados Elasticsearch). Com `DATA=db`, os índices são criados automaticamente.
- **Informação de futebol** — [src/main/Data/foccacia-fapi-data.mjs](src/main/Data/foccacia-fapi-data.mjs) pede competições e plantéis à api.football-data.org e guarda temporariamente para não ultrapassar o limite de 12 pedidos por minuto.
- **Páginas e API** — [src/main/web/api/foccacia-routes.mjs](src/main/web/api/foccacia-routes.mjs) responde em JSON; os ficheiros em [src/main/web/routes](src/main/web/routes) definem os endereços das páginas e da API; [src/main/web/ui](src/main/web/ui) prepara os dados para as vistas.
- **Utilitários e erros** — [src/main/utils/foccacia-utils.mjs](src/main/utils/foccacia-utils.mjs) e [src/main/error/foccacia-error.mjs](src/main/error/foccacia-error.mjs) tratam de mensagens claras e validações.

## Exemplo de pedido
1. O utilizador carrega num botão para adicionar um jogador ao seu grupo.
2. O servidor verifica se a sessão está ativa e identifica o grupo.
3. Vai buscar os dados da competição, encontra o jogador e confirma que cabe no grupo.
4. Guarda a alteração (em memória ou na base de dados) e devolve uma resposta de sucesso.

## Páginas e ficheiros estáticos
- Páginas e layouts em [views](views); ficheiros estáticos (CSS/JS/imagens) em [public](public).

## Notas de operação
- Documentação interativa em `/api-docs` (usa [docs/foccacia-api-spec.yaml](docs/foccacia-api-spec.yaml)).
- Registos de execução gravados em `./logs/foccacia-<timestamp>.log`.
- Em modo base de dados, o servidor confirma que o Elasticsearch está disponível; se não estiver, usa o modo em memória para não bloquear.
