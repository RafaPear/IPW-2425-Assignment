# Instalação e Configuração

Passos assumem que a instância Elasticsearch do docente está disponível; a sementeira de dados de demonstração corre como um script npm separado.

## Requisitos prévios
- Node.js 20+ e npm.
- Ficheiro `.env` na raiz do repositório (modelo abaixo).

## Criar `.env`
```
# Servidor
PORT=3000
NODE_ENV=development
SECRET=<segredo-de-sessão>

# API de Dados de Futebol (opcional para dados reais)
FOOTBALL_API_KEY=<token api.football-data.org>

# Armazenamento
DATA=db                        # use db para dados de teste persistentes
DB_HOST=http://localhost:9200  # Elasticsearch do docente
```

## Instalar dependências
```bash
npm install
```

## Semear dados de demonstração (script separado)
```bash
npm run createDbData
```
Cria um utilizador/grupo de demonstração e adiciona alguns jogadores de exemplo sem chamar a API externa. Valores por defeito: utilizador `demo`, password `demo`, token `demo-token`. Pode alterar via `SEED_USERNAME`, `SEED_PASSWORD`, `SEED_TOKEN`, `SEED_GROUP`, `SEED_GROUP_DESC` se necessário.

## Correr testes
```bash
npm test
```

## Arrancar a aplicação
```bash
npm start
```
Abrir http://localhost:3000. Iniciar sessão com as credenciais semeadas (ou as fornecidas pelo docente). Swagger UI: http://localhost:3000/api-docs.
