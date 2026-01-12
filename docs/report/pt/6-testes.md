# Testes

Objetivo: validar as funcionalidades sem depender de acessos externos.

## Ferramentas
- Mocha (executado com `npm test`), Chai para asserções e Sinon para mocks/stubs; utilitários em [src/test/utils](src/test/utils).

## Abrangencia
- Chamadas à API de futebol simuladas (sem tráfego externo).
- Camadas de armazenamento em memoria e em Elasticsearch.
- Logica de negocio, rotas HTTP e tratamento de erros.

## Execução
```bash
npm test
```
Recomendações:
- Definir `DATA=mem` no `.env` para evitar dependência de Elasticsearch durante os testes.
- `FOOTBALL_API_KEY` não é necessária; as respostas são simuladas.
- Filtragem opcional: `npm test -- --grep "logic"`.

## Resultados esperados
- Listagem das suites com sucesso/erro. Nao há relatorio de cobertura configurado.
