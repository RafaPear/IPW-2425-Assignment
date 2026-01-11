# Instalacao e Configuracao

Guia conciso para preparar o ambiente de execucao.

## Requisitos previos
- **Node.js 20 ou superior** (inclui npm), necessario para executar o servidor.
- Ficheiro **`.env`** na raiz do projeto com as configuracoes da aplicacao (modelo abaixo).
- **Opcional**: **Java 17+** apenas se pretender persistir dados em Elasticsearch.

## Criar o ficheiro `.env`
Utilize a seguinte base e ajuste os valores indicados:

```
# Servidor
PORT=3000
NODE_ENV=development
SECRET=defina-um-segredo

# Dados de futebol (chave da api.football-data.org)
FOOTBALL_API_KEY=insira-a-chave

# Armazenamento
DATA=mem                       # mem para desenvolvimento rapido
DB_HOST=http://localhost:9200   # usado apenas quando DATA=db
```

Sem chave `FOOTBALL_API_KEY`, a interface arranca mas nao carrega dados reais da API externa.

## Instalar dependencias (passo unico)
```bash
npm install
```

## Execucao em modo memoria (nao persistente)
```bash
npm start
```
Abrir http://localhost:3000 e criar utilizador em **Create User**; iniciar sessao em **Log In**. Os dados sao limpos quando o servidor e encerrado.

## Execucao com persistencia em Elasticsearch (opcional)
1) Na raiz do projeto, arrancar o Elasticsearch e aguardar cerca de 1 minuto:
```bash
./startdb.sh
```
2) Definir `DATA=db` e confirmar `DB_HOST` no `.env`.
3) Iniciar a aplicacao:
```bash
npm start
```
Os indices `users` e `groups` sao criados automaticamente.

## Pos-arranque
- Documentacao interativa em http://localhost:3000/api-docs.
- Pagina inicial em http://localhost:3000/.
- http://localhost:3000/groups lista os grupos do utilizador autenticado; as rotas JSON em `/api/...` exigem sessao ativa e cabecalho `Authorization: Bearer <token>`.
