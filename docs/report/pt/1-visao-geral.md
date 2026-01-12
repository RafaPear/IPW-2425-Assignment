# FOCCACIA — Visão Geral do Projeto

Projeto académico realizado no âmbito da unidade curricular **Introdução à Programação na Web** (LEIC, ISEL).  
Equipa: **Rafael Pereira (52880)**, **Ian Frunze (52867)**, **Tito Silva (53118)**.

## Objetivo

- Aplicação web para consultar competições e plantéis reais e construir um “onze ideal” por época desportiva.
- Cada utilizador pode registar-se, autenticar-se, criar e gerir coleções de jogadores organizadas em grupos.
- Cada conta recebe um token próprio para consumo da API. Não existe perfil de administrador.

## Funcionamento a alto nível

- O servidor gera páginas no lado do servidor (SSR).
- Os dados podem residir em memória (modo rápido para desenvolvimento) ou em Elasticsearch incluído no projeto.
- As competições e os plantéis são obtidos a partir da API pública football-data.org; existe cache interna para
  respeitar o limite de 12 pedidos por minuto.

## Principais tecnologias

- Servidor Node.js com Express; vistas geradas em Handlebars.
- Gestão de sessão com Passport (autenticação por utilizador e palavra-passe).
- Camada de dados em memória ou Elasticsearch, selecionada por variáveis de ambiente.

## Localização do código

- [src/main/foccacia-server.mjs](../../../src/main/foccacia-server.mjs): arranque do servidor e seleção do backend de dados.
- [src/main/Services/foccacia-logic.mjs](../../../src/main/Services/foccacia-logic.mjs): lógica de domínio e validações.
- [src/main/Data](../../../src/main/Data): acesso à API de futebol e implementações de armazenamento (memória e Elasticsearch).
- [src/main/web](../../../src/main/web): rotas HTTP e ligação com a interface web.
- [views](../../../views) e [public](../../../public): vistas e recursos estáticos (CSS/JS/imagens).

## Leitura complementar

- Instalação: [2-instalacao.md](2-instalacao.md)
- Arquitetura: [3-arquitetura.md](3-arquitetura.md)
- Dados: [4-base-dados.md](4-base-dados.md)
- API: [5-api.md](5-api.md)
- Testes: [6-testes.md](6-testes.md)
- Resolução de Problemas: [7-problemas.md](7-problemas.md)
