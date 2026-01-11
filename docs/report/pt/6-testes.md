# Testes

Objetivo: validar as funcionalidades nucleares sem depender de acessos externos.

## Ferramentas
- Mocha (executado com `npm test`), Chai para assercoes e Sinon para mocks/stubs; utilitarios em [src/test/utils](src/test/utils).

## Abrangencia
- Chamadas à API de futebol simuladas (sem trafego externo).
- Camadas de armazenamento em memoria e em Elasticsearch.
- Logica de negocio, rotas HTTP e tratamento de erros.

## Execucao
```bash
npm test
```
Recomendacoes:
- Definir `DATA=mem` no `.env` para evitar dependencia de Elasticsearch durante os testes.
- `FOOTBALL_API_KEY` nao e necessaria; as respostas sao simuladas.
- Filtragem opcional: `npm test -- --grep "logic"`.

## Resultados esperados
- Listagem das suites com sucesso/erro. Nao ha relatorio de cobertura configurado.
