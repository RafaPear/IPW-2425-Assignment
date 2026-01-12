# FOCCACIA — Visao Geral do Projeto

Projeto academico realizado na unidade curricular **Introdução a Programação na Web** (LEIC, ISEL). Equipa: **Rafael Pereira (52880)**, **Ian Frunze (52867)**, **Tito Silva (53118)**.

## Objetivo
- Aplicação web para consultar competicoes e plantéis reais e construir um "onze ideal" por época desportiva.
- Cada utilizador pode registar-se, autenticar-se e gerir coleções de jogadores organizadas em grupos.
- Cada conta recebe um token próprio para consumo programático da API. Nao existe perfil de administrador.

## Funcionamento em alto nível
- O servidor gera páginas no lado do servidor (SSR) e disponibiliza um conjunto reduzido de endpoints JSON para automatização.
- Os dados podem residir em memória (modo rápido para desenvolvimento) ou em Elasticsearch incluído no projeto (persistência opcional).
- As competições e plantéis sao obtidos da API pública football-data.org; existe cache interna para respeitar o limite de 12 pedidos por minuto.

## Principais tecnologias
- Servidor Node.js com Express; vistas geradas em Handlebars.
- Gestão de sessão com Passport (autenticação por utilizador/password).
- Camada de dados em memória ou Elasticsearch 9.2, selecionada em configuração.

## Localizacao do codigo
- [src/main/foccacia-server.mjs](src/main/foccacia-server.mjs): arranque do servidor e seleção do backend de dados.
- [src/main/Services/foccacia-logic.mjs](src/main/Services/foccacia-logic.mjs): lógica de dominio e validações.
- [src/main/Data](src/main/Data): acesso à API de futebol e implementações de armazenamento (memória e Elasticsearch).
- [src/main/web](src/main/web): rotas HTTP e ligação com a interface web.
- [views](views) e [public](public): vistas e recursos estáticos (CSS/JS/imagens).

## Leitura complementar
- Instalação: [2-instalacao.md](2-instalação.md)
- Arquitetura: [3-arquitetura.md](3-arquitetura.md)
- Dados: [4-base-dados.md](4-base-dados.md)
- API: [5-api.md](5-api.md)
- Testes: [6-testes.md](6-testes.md)
- Resolucao de Problemas: [7-problemas.md](7-problemas.md)
