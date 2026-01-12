# FOCCACIA — Visao Geral do Projeto

Projeto academico realizado na unidade curricular **Introducao a Programacao na Web** (LEIC, ISEL). Equipa: **Rafael Pereira (52880)**, **Ian Frunze (52867)**, **Tito Silve (53118)**.

## Objetivo
- Aplicacao web para consultar competicoes e plantéis reais.
- Cada utilizador pode registar-se, autenticar-se, criar e gerir equipas personalizados de jogadores organizadas em grupos.
- Cada conta recebe um token proprio para consumo da API. Nao existe perfil de administrador.

## Funcionamento em alto nivel
- Os dados podem residir em memoria (modo rapido para desenvolvimento) ou em Elasticsearch incluído no projeto.
- As competicoes e plantéis são obtidos da API publica football-data.org; para respeitar o limite de 12 pedidos por minuto, existe uma cache interna.

## Principais tecnologias
- Principais tecnologias: Servidor Node.js com Express, com vistas geradas em Handlebars.
- A gestão de sessões é feita com Passport, utilizando autenticação por utilizador e palavra-passe. 
- A camada de dados pode ser em memória ou em Elasticsearch, sendo selecionada através de variáveis de ambiente.

## Localização do código
- [src/main/foccacia-server.mjs](src/main/foccacia-server.mjs): arranque do servidor e seleção do backend de dados.
- [src/main/Services/foccacia-logic.mjs](src/main/Services/foccacia-logic.mjs): lógica de domínio e validações.
- [src/main/Data](src/main/Data): acesso à API de futebol e implementações de armazenamento (memória e Elasticsearch).
- [src/main/web](src/main/web): rotas HTTP e ligação com a interface web.
- [views](views) e [public](public): vistas e recursos estáticos (CSS/JS/imagens).

## Leitura complementar
- Instalação: [2-instalacao.md](2-instalacao.md)
- Arquitetura: [3-arquitetura.md](3-arquitetura.md)
- Dados: [4-base-dados.md](4-base-dados.md)
- API: [5-api.md](5-api.md)
- Testes: [6-testes.md](6-testes.md)
- Resolucao de Problemas: [7-problemas.md](7-problemas.md)
