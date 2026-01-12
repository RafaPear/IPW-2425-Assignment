import fs from "fs";
import yaml from "js-yaml";
import swaggerUi from "swagger-ui-express";
import dotenv from "dotenv";
import utils from "./utils/foccacia-utils.mjs";

dotenv.config({quiet: true});

export default function serverUtilsFunction() {
    function activateLoggingToFile(logFilePath) {
        fs.mkdirSync(logFilePath.replace(/\/[^\/]*$/, ""), {recursive: true});
        if (!fs.existsSync(logFilePath)) fs.writeFileSync(logFilePath, "");

        const logStream = fs.createWriteStream(logFilePath, {flags: "a"});

        /**
         * Creates a logger wrapper that logs to both file and console.
         * This is a higher-order function that returns a new function wrapping the original logger.
         *
         * @param {string} level - Log level (INFO, WARNING, ERROR, CRITICAL)
         * @param {Function} originalFn - Original logging function to wrap
         * @returns {Function} Wrapped logger function that logs to file and calls original
         */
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
        app.use((err, req, res, _next) => {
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

    function userAuthMiddleware(req, res, next) {
        if (req.isAuthenticated()) {
            return next();
        }
        res.redirect('/logIn');
    }

    return {
        initConfigureApp,
        activateLoggingToFile,
        userAuthMiddleware,
    }
}