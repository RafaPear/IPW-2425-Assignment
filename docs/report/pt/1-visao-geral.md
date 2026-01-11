# FOCCACIA - Visão Geral do Projeto

Projeto académico da unidade curricular **Introdução à Programação na Web** (LEIC, ISEL). Equipa de 3 elementos: **Rafael Pereira (52880)**, **Ian Frunze (n.º a inserir)**, **Tito Silve (n.º a inserir)**.

## O que é
- Aplicação web que permite consultar competições e equipas reais e criar um "onze ideal" para cada época.
- Cada utilizador pode registar-se, iniciar sessão e gerir os seus grupos de jogadores.
- Cada conta tem o seu token próprio para chamadas de API; não existe conta de administrador.

## Como funciona (em termos simples)
- A app mostra páginas web tradicionais (sem precisar de instalar nada no navegador) e disponibiliza um conjunto reduzido de endpoints para quem queira automatizar operações.
- Os dados podem ficar só em memória (modo rápido para testes) ou ser guardados numa base de dados Elasticsearch incluída no projeto.
- A informação sobre competições e plantéis vem da API pública football-data.org; o sistema guarda em cache para não exceder os 12 pedidos por minuto.

## Tecnologias (breve)
- Servidor Node.js com Express e páginas geradas com Handlebars.
- Sessões de utilizador geridas com Passport (utilizador/password).
- Armazenamento: memória ou Elasticsearch 9.2 (opcional) para persistir dados entre arranques.

## Onde está o quê
- [src/main/foccacia-server.mjs](src/main/foccacia-server.mjs): arranque do servidor e escolha do armazenamento.
- [src/main/Services/foccacia-logic.mjs](src/main/Services/foccacia-logic.mjs): regras do domínio e validações.
- [src/main/Data](src/main/Data): ligação à API de futebol e camadas de dados (memória/Elasticsearch).
- [src/main/web](src/main/web): rotas da API e páginas da interface.
- [views](views) e [public](public): páginas e ficheiros estáticos (CSS/JS/imagens).

## Para saber mais
- Instalação: [2-instalacao.md](2-instalacao.md)
- Arquitetura: [3-arquitetura.md](3-arquitetura.md)
- Dados: [4-base-dados.md](4-base-dados.md)
- API: [5-api.md](5-api.md)
- Testes: [6-testes.md](6-testes.md)
- Resolução de Problemas: [7-problemas.md](7-problemas.md)
