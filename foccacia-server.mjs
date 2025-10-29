import express from 'express';
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import yaml from 'js-yaml';
import dotenv from 'dotenv';

dotenv.config({quiet: true});

const app = express();

const swaggerDocument = yaml.load(fs.readFileSync('./docs/foccacia-api-spec.yaml', 'utf8'));
const options = {
  explorer: true,
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, options));

// start server
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});