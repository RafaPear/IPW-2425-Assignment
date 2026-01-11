# Resolução de Problemas

Guia rápido em linguagem simples.

## Arranque
- A aplicação fecha logo: confirme que o ficheiro `.env` tem `PORT` e `SECRET`. Sem `PORT` não há servidor.
- Porto 3000 ocupado: `lsof -i :3000` mostra o processo; feche-o ou arranque com `PORT=3001 npm start`.
- Em modo base de dados dá erro: certifique-se de que correu `./startdb.sh`, que `DB_HOST` está correto e espere cerca de 1 minuto.

## Autenticação
- Não consigo fazer login: crie primeiro um utilizador em **Create User** e depois entre.
- Resposta 401 nas rotas JSON: além do login, inclua `Authorization: Bearer <token>` e certifique-se de que o cookie de sessão (`connect.sid`) está presente.

## API de Futebol
- Falhas ao listar competições/equipas: coloque uma chave válida em `FOOTBALL_API_KEY` e lembre-se do limite de 12 pedidos por minuto; faça pausas se necessário.

## Elasticsearch
- Não liga: tente `curl $DB_HOST` após esperar 30–60 segundos; veja os registos em `elasticsearch-9.2.2/logs/`.
- Índices em falta: reinicie a aplicação; `users` e `groups` criam-se sozinhos em modo `DATA=db`.

## Instalação/execução
- Dependências com erro: `rm -rf node_modules package-lock.json && npm install`.
- Erros de JSON: reveja os dados enviados; corpo mal formatado causa falhas.

## Onde ver pistas
- Registos: `logs/foccacia-*.log`.
- Especificação: http://localhost:3000/api-docs para confirmar formatos de pedido/resposta.
