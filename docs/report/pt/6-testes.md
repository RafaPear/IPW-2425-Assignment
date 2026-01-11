# Testes

Objetivo: garantir que as principais funções funcionam como descrito, sem precisar de aceder à Internet durante os testes.

## Ferramentas usadas
- Mocha (corre com `npm test`), Chai para verificações, Sinon para simular chamadas externas. Os utilitários estão em [src/test/utils](src/test/utils).

## O que é testado
- Pedidos à API de futebol (simulados, sem bater na Internet).
- Armazenamento em memória e em Elasticsearch.
- Regras de negócio (serviços), rotas e tratamento de erros.

## Como correr
```bash
npm test
```
Dicas rápidas:
- Use `DATA=mem` no `.env` para não depender do Elasticsearch.
- `FOOTBALL_API_KEY` não é necessária para os testes porque as respostas são simuladas.
- Pode filtrar testes com `npm test -- --grep "logic"`.

## O que vai ver
- Listagem das suites (cerca de uma dúzia) com mensagens de sucesso/erro. Não está configurado relatório de cobertura.
