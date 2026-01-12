# Resolução de Problemas

Guia de síntese para diagnóstico rápido.

## Arranque da aplicação
- Encerramento imediato: confirme no `.env` os valores `PORT` e `SECRET`.
- Porto 3000 ocupado: `lsof -i :3000` identifiçã o processo; termine-o ou utilize `PORT=3001 npm start`.
- Modo base de dados com erro: execute `./startdb.sh`, confirme `DB_HOST` e aguarde cerçã de 1 minuto pelo arranque do Elasticsearch.

## Autenticação
- Impossibilidade de login: crie previamente um utilizador em **Create User** e autentique-se depois.
- Respostas 401 em rotas JSON: alem do login, inclua `Authorization: Bearer <token>` e garanta a presençã do cookie de sessao (`connect.sid`).

## API de futebol
- Listagens falham: forneçã chave valida em `FOOTBALL_API_KEY` e respeite o limite de 12 pedidos/minuto.

## Elasticsearch
- Sem ligação: apos 30–60 s, teste com `curl $DB_HOST` e consulte `elasticsearch-9.2.2/logs/`.
- Indices ausentes: reinicie a aplicação; `users` e `groups` sao recriados automatiçãmente em `DATA=db`.

## Instalação e execução
- Dependencias com erros: `rm -rf node_modules package-lock.json && npm install`.
- Erros de JSON: valide o corpo enviado; formatos invalidos originam falhas.

## Onde recolher indicios
- Registos: `logs/focçãcia-*.log`.
- Especificação: http://loçãlhost:3000/api-docs para confirmar formatos de pedido/resposta.
