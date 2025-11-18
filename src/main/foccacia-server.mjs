import express from 'express';
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import yaml from 'js-yaml';
import dotenv from 'dotenv';
import webApi from './WebApi/foccacia-routes.mjs'
import { wrap } from './WebApi/foccacia-handler.mjs'

dotenv.config({quiet: true});

const app = express();
app.use(express.json());

const swaggerDocument = yaml.load(fs.readFileSync('./docs/foccacia-api-spec.yaml', 'utf8'));
const options = {
  explorer: true,
}

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, options))

app.get("/competitions", wrap(webApi.getCompetitions))

app.get("/competitions/:competitionCode/teams", wrap(webApi.getTeams))

//app.post("/users", webApi.createUser)

//app.post("/groups", webApi.createGroup)
//app.put("/groups/:groupId", webApi.editGroup) GARANTIR INDEPOTÊNCIA
//app.get("/groups/:groupId", webApi.getGroupDetails)
//app.get("/groups", webApi.listAllGroups)
//app.delete("/groups/:groupId", webApi.deleteGroup)

//app.post("/groups/:groupId/players", webApi.addPlayer)
//app.delete("/groups/:groupId/players/:playerId", webApi.removePlayer)

// Server Start
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});