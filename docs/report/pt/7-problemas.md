# Resolução de Problemas

Guia de síntese para diagnóstico rápido.

## Arranque da aplicação
- Encerramento imediato: confirme no ficheiro `.env` os valores de `PORT`.
- Porto 3000 ocupado: utilize `lsof -i :3000` para identificar o processo; termine-o ou inicie a aplicação com `PORT=3001 npm start`.

## Autenticação
- Impossibilidade de login: crie previamente um utilizador em **Create User** e só depois efetue a autenticação.

## API de futebol
- Falhas nas listagens: forneça uma chave válida em `FOOTBALL_API_KEY`, nas variáveis de ambiente,  e respeite o limite de 12 pedidos por minuto.

## Elasticsearch
- Índices ausentes: reinicie a aplicação; os índices `users` e `groups` são recriados automaticamente quando `DATA=db`, nas variáveis de ambiente.

## Instalação e execução
- Erros nas dependências: execute `rm -rf node_modules package-lock.json && npm install`.

## Onde recolher indícios
- Registos: `logs/foccacia-*.log`.
- Especificação: http://localhost:3000/api-docs para confirmar os formatos de pedido e resposta.
