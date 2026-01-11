# FOCCACIA — Visao Geral do Projeto

Projeto academico realizado na unidade curricular **Introducao a Programacao na Web** (LEIC, ISEL). Equipa: **Rafael Pereira (52880)**, **Ian Frunze (n.o a inserir)**, **Tito Silve (n.o a inserir)**.

## Objetivo
- Aplicacao web para consultar competicoes e plantéis reais e construir um "onze ideal" por epoca desportiva.
- Cada utilizador pode registar-se, autenticar-se e gerir colecoes de jogadores organizadas em grupos.
- Cada conta recebe um token proprio para consumo programatico da API. Nao existe perfil de administrador.

## Funcionamento em alto nivel
- O servidor gera paginas no lado do servidor (SSR) e disponibiliza um conjunto reduzido de endpoints JSON para automatizacao.
- Os dados podem residir em memoria (modo rapido para desenvolvimento) ou em Elasticsearch incluído no projeto (persistencia opcional).
- As competicoes e plantéis sao obtidos da API publica football-data.org; existe cache interna para respeitar o limite de 12 pedidos por minuto.

## Principais tecnologias
- Servidor Node.js com Express; vistas geradas em Handlebars.
- Gestao de sessao com Passport (autenticacao por utilizador/password).
- Camada de dados em memoria ou Elasticsearch 9.2, selecionada em configuracao.

## Localizacao do codigo
- [src/main/foccacia-server.mjs](src/main/foccacia-server.mjs): arranque do servidor e selecao do backend de dados.
- [src/main/Services/foccacia-logic.mjs](src/main/Services/foccacia-logic.mjs): logica de dominio e validacoes.
- [src/main/Data](src/main/Data): acesso à API de futebol e implementacoes de armazenamento (memoria e Elasticsearch).
- [src/main/web](src/main/web): rotas HTTP e ligacao com a interface web.
- [views](views) e [public](public): vistas e assets estaticos (CSS/JS/imagens).

## Leitura complementar
- Instalacao: [2-instalacao.md](2-instalacao.md)
- Arquitetura: [3-arquitetura.md](3-arquitetura.md)
- Dados: [4-base-dados.md](4-base-dados.md)
- API: [5-api.md](5-api.md)
- Testes: [6-testes.md](6-testes.md)
- Resolucao de Problemas: [7-problemas.md](7-problemas.md)
