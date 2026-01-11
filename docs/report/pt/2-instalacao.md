# Instalação e Configuração

Guia pensado para quem não tem experiência de desenvolvimento.

## O que precisa antes de começar
- **Node.js 20 ou superior** (inclui npm). É o programa que executa o servidor.
- Um ficheiro **`.env`** na raiz do projeto para guardar as configurações (ver abaixo).
- **Opcional**: **Java 17+** apenas se quiser guardar dados de forma persistente usando o Elasticsearch incluído. Se não sabe o que é, ignore e use o modo em memória.

## Criar o ficheiro de configurações (`.env`)
Copie estes valores e preencha os campos assinalados:

```
# Servidor
PORT=3000
NODE_ENV=development
SECRET=escolha-um-segredo-qualquer

# Dados de futebol (chave da api.football-data.org)
FOOTBALL_API_KEY=coloque-a-sua-chave-aqui

# Armazenamento
DATA=mem                    # use mem para testes simples
DB_HOST=http://localhost:9200  # só é usado quando DATA=db
```

Se não tiver chave para a API de futebol, pode deixar `FOOTBALL_API_KEY` em branco para testar a interface; as listas reais não serão carregadas.

## Instalar dependências (uma vez)
```bash
npm install
```

## Executar de forma simples (dados não persistem)
```bash
npm start
```
Abra http://localhost:3000 no navegador. Use **Create User** para criar uma conta e **Log In** para entrar. Os dados apagam-se quando fechar o servidor.

## Executar com dados guardados (opcional)
1) Na raiz do projeto, inicie o Elasticsearch e espere cerca de 1 minuto:
```bash
./startdb.sh
```
2) No `.env`, coloque `DATA=db` e confirme `DB_HOST`.
3) Inicie a aplicação:
```bash
npm start
```
Os índices `users` e `groups` são criados automaticamente.

## Depois de arrancar
- Documentação interativa em http://localhost:3000/api-docs.
- Página inicial em http://localhost:3000/.
- A página http://localhost:3000/groups mostra os grupos do utilizador autenticado (começa vazia). As chamadas JSON a `/api/...` usam sessão (cookie) mais `Authorization: Bearer <token>`.
