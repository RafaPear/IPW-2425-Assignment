import express from 'express';
import swaggerUi from 'swagger-ui-express';
import fs from 'fs';
import yaml from 'js-yaml';
import dotenv from 'dotenv';
import { exec } from 'child_process';

dotenv.config({quiet: true});

const app = express();

const swaggerDocument = yaml.load(fs.readFileSync('./docs/foccacia-api-spec.yaml', 'utf8'));
const options = {
  explorer: false,
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, options));

// Endpoint de restart
app.get('/api/restart', (req, res) => {
  // const key = req.headers['x-api-key']

  // // Proteção básica
  // if (key !== API_KEY) {
  //   console.warn('Tentativa de restart não autorizada!')
  //   return res.status(403).send('Acesso negado ❌')
  // }

  const path = process.env.BATCH_PATH;
  if (!path) return

  res.send('Restarting');

  // Executa o ficheiro .bat
  exec(`start cmd /c "${path}"`, (error, stdout, stderr) => {
    if (error) {
      console.error('Erro ao executar o batch:', error)
      return
    }
    console.log('Saída do batch:\n', stdout)
    if (stderr) console.error('Erros do batch:\n', stderr)
  })
})


// start server
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});