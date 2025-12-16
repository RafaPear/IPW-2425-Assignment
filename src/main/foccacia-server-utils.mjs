import fs from "fs";
import yaml from "js-yaml";
import express from "express";
import swaggerUi from "swagger-ui-express";
import dotenv from "dotenv";

import error from "./error/foccacia-error.mjs";
import utils from "./utils/foccacia-utils.mjs";

dotenv.config({ quiet: true });

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";

export default function serverUtilsFunction(webApi) {
  function activateLoggingToFile(logFilePath) {
    fs.mkdirSync(logFilePath.replace(/\/[^\/]*$/, ""), { recursive: true });
    if (!fs.existsSync(logFilePath)) fs.writeFileSync(logFilePath, "");
    
    const logStream = fs.createWriteStream(logFilePath, { flags: "a" });
    const wrapLogger = (level, originalFn) => (message, context = "") => {
      logStream.write(`[${level}] [${new Date().toISOString()}] [${context}] ${message}\n`);
      originalFn(message, context);
    };

    utils.logInfo = wrapLogger('INFO', utils.logInfo);
    utils.logWarning = wrapLogger('WARNING', utils.logWarning);
    utils.logError = wrapLogger('ERROR', utils.logError);
    utils.logCritical = wrapLogger('CRITICAL', utils.logCritical);
  }

  function initConfigureApp(app) {
    app.use((err, req, res, next) => {
      if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
          error: "Invalid JSON format",
          cause: err.message,
        });
      }

      return res.status(500).json({
        error: "Internal error",
      });
    });

    try {
      const swaggerDocument = yaml.load(
        fs.readFileSync("./docs/foccacia-api-spec.yaml", "utf8")
      );
      const options = {
        explorer: true,
      };

      app.use(
        "/api-docs",
        swaggerUi.serve,
        swaggerUi.setup(swaggerDocument, options)
      );
    } catch (e) {
      utils.logWarning(
        "Could not load API documentation: " + e,
        "foccacia-server"
      );
    }
  }

  function adminAuthMiddleware(req, res, next) {
    try {
      const token = utils.parseAuthToken(req);
      if (ADMIN_TOKEN.length == 0 || token !== ADMIN_TOKEN) {
        return res.status(401).send("Unauthorized");
      }
      next();
    } catch (err) {
      utils.logError(`Error in adminAuthMiddleware: ${err.message}`, "adminAuthMiddleware");
      error.ErrorMap(err, res);
    }
  }

  async function userAuthMiddleware(req, res, next) {
    try {
      const token = utils.parseAuthToken(req);
      const authenticated = await webApi.authUser(token);
      if (authenticated || (ADMIN_TOKEN.length > 0 && token === ADMIN_TOKEN)) {
        return next();
      }
      res.status(401).send("Unauthorized");
    } catch (err) {
      utils.logError(`Error in userAuthMiddleware: ${err.message}: ${err.cause}`, "userAuthMiddleware");
      error.ErrorMap(err, res);
    }
  }

  return {
    initConfigureApp,
    activateLoggingToFile,
    adminAuthMiddleware,
    userAuthMiddleware,
  }
}