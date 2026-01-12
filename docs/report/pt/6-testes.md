# Testes

Objetivo: validar as funcionalidades sem depender de acessos externos.

## Ferramentas
- Mocha (executado com `npm test`), Chai para assercoes e Sinon para mocks/stubs; utilitarios em [src/test/utils](src/test/utils).

## Abrangência
- Chamadas à API de futebol simuladas (sem trafego externo).
- Camadas de armazenamento em memoria e em Elasticsearch.
- Logica de negocio, rotas HTTP e tratamento de erros.

## Execução
```bash
npm test
```
Recomendações:
- Definir `DATA=mem` no `.env` para evitar dependencia de Elasticsearch durante os testes.
- `FOOTBALL_API_KEY` não è necessária; as respostas são simuladas.
- Filtragem opcional: `npm test -- --grep "logic"`.

## Resultados esperados
- Resultado com sucesso/erro.
