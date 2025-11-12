import express from 'express';
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import yaml from 'js-yaml';
import dotenv from 'dotenv';
import { exec } from 'child_process';
import webApi from './foccacia-web-api.mjs'

dotenv.config({quiet: true});

const app = express();

const swaggerDocument = yaml.load(fs.readFileSync('./docs/foccacia-api-spec.yaml', 'utf8'));
const options = {
  explorer: true,
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, options));

app.get("/competitions", webApi.getCompetitions)
app.get("/competitions", webApi.getCompetitions)

// Server Start
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});