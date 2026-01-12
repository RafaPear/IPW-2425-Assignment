# Resolução de Problemas

Guia de síntese para diagnóstico rápido.

## Arranque da aplicação

- Encerramento imediato: confirme no `.env` o valor `PORT`.
- Porto 3000 ocupado: `lsof -i :3000` identifica o processo; termine-o ou utilize `PORT=3001 npm start`.
- Erros no arranque em modo DB: assegure que o Elasticsearch está a correr (`./startdb.sh`), verifique `DB_HOST`, e permita 30–60 s para inicialização.

## Autenticação

- Impossibilidade de login: crie previamente um utilizador em **Create User** e autentique-se depois com as mesmas credenciais.
- Respostas 401 em rotas JSON: além do login, inclua `Authorization: Bearer <token>` e garanta a presença do cookie de sessão (`connect.sid`) para rotas protegidas.

## API de futebol

- Listagens falham: forneça chave válida em `FOOTBALL_API_KEY` e respeite o limite de 12 pedidos/minuto.

## Elasticsearch

- Índices ausentes: reinicie a aplicação; `users` e `groups` são recriados automaticamente em `DATA=db`.

## Instalação e execução

- Erros de dependências: `rm -rf node_modules package-lock.json && npm install`.
- Erros de JSON: valide o corpo enviado; formatos inválidos originam falhas.

## Onde recolher indícios

- Logs da aplicação: pasta [logs](../../../logs) (`foccacia-*.log`).
