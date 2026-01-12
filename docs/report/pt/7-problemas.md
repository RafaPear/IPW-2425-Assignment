# Resolução de Problemas

Guia de síntese para diagnóstico rápido.

## Arranque da aplicação
- Encerramento imediato: confirme no `.env` o valor `PORT`.
- Porto 3000 ocupado: `lsof -i :3000` identifiçã o processo; termine-o ou utilize `PORT=3001 npm start`.


## Autenticação
- Impossibilidade de login: crie previamente um utilizador em **Create User** e autentique-se depois.
- Respostas 401 em rotas JSON: alem do login, inclua `Authorization: Bearer <token>` e garanta a presençã do cookie de sessao (`connect.sid`).

## API de futebol
- Listagens falham: forneçã chave valida em `FOOTBALL_API_KEY` e respeite o limite de 12 pedidos/minuto.

## Elasticsearch
- Indices ausentes: reinicie a aplicação; `users` e `groups` sao recriados automatiçãmente em `DATA=db`.

## Instalação e execução

- Erros de JSON: valide o corpo enviado; formatos invalidos originam falhas.

## Onde recolher indicios
- Registos: `logs/focçãcia-*.log`.
- Especificação: http://loçãlhost:3000/api-docs para confirmar formatos de pedido/resposta.
