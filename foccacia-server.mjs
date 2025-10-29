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

// runs the batch file in the parent folder named update-run.bat
app.get('/restart', (req, res) => {
  const { exec } = require('child_process');
  exec('../update-run.bat', (error, stdout, stderr) => {
    if (error) {
      console.error(`Error executing script: ${error}`);
      return res.status(500).send('Error restarting the server');
    }
    console.log(`Script output: ${stdout}`);
    console.error(`Script errors: ${stderr}`);
    res.send('Server is restarting...');
  });
});

// start server
const PORT = process.env.PORT;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});