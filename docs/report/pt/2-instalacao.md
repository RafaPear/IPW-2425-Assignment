# Instalação e Configuração

Os seguintes passos assumem que a instância do Elasticsearch fornecida pelo docente esteja disponível. Os dados de demonstração são carregados por um script npm separado.

## Requisitos prévios

- Node.js 20+ e npm.
- Ficheiro `.env` na raiz do repositório (modelo abaixo).

## Criar `.env`

```
# Servidor
PORT=3000
NODE_ENV=development

# API de Dados de Futebol (opcional para dados reais)
FOOTBALL_API_KEY=<token api.football-data.org>

# Armazenamento
# Por defeito: em memória (sem persistência)
DATA=mem
# Para activar persistência com Elasticsearch, definir:
# DATA=db
DB_HOST=http://localhost:9200  # Elasticsearch fornecido pelo docente
```

## Instalar dependências

```bash
npm install
```

## Semear dados de demonstração (script separado)

```bash
npm run createDbData
```

Cria um utilizador/grupo de demonstração e adiciona alguns jogadores de exemplo sem chamar a API externa. Valores por defeito: utilizador `demo`, password `demo`, token `demo-token`. Pode sobrepor via `SEED_USERNAME`, `SEED_PASSWORD`, `SEED_TOKEN`, `SEED_GROUP`, `SEED_GROUP_DESC` se necessário.

## Correr testes

```bash
npm test
```

## Executar a aplicação

```bash
npm start
```

Abrir http://localhost:3000. Iniciar sessão com as credenciais carregadas (ou as fornecidas pelo docente). Swagger UI: http://localhost:3000/api-docs.
