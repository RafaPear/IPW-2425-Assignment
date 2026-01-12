import express from "express";
import {engine} from "express-handlebars";
import cookieParser from 'cookie-parser';
import dotenv from "dotenv";

import webapiFunction from "./web/api/foccacia-routes.mjs";
import webuiFunction from "./web/ui/foccacia-site.mjs";
import servicesFunction from "./Services/foccacia-logic.mjs";
import serverUtilsFunction from "./foccacia-server-utils.mjs";
import error from "./error/foccacia-error.mjs";
import utils from "./utils/foccacia-utils.mjs";
import loadDataLayer from "./data-bootstrap.mjs";

import configurePassport from "./web/auth/passport-config.mjs";

import homeRouter from "./web/routes/home.mjs";
import usersRouter from "./web/routes/users.mjs";
import competitionsRouter from "./web/routes/competitions.mjs";
import groupsRouter from "./web/routes/groups.mjs";
import apiPlayersRouter from "./web/routes/apiPlayers.mjs";

dotenv.config({quiet: true});

const serverState = {
    dataScheme: process.env.DATA
};

process.on("exit", (code) =>
    utils.logInfo(`[EXIT] Process exiting with code: ${code}`, "foccacia-server")
);
process.on("beforeExit", (code) =>
    utils.logInfo(`[BEFORE EXIT] Process about to exit with code: ${code}`, "foccacia-server")
);

// Initialize data layer and services
const {data, schemeUsed} = await loadDataLayer(serverState.dataScheme);
serverState.dataScheme = schemeUsed;
const services = await servicesFunction(data);
const webApi = webapiFunction(services);
const webUi = webuiFunction(services);
const {
    initConfigureApp,
    userAuthMiddleware,
    activateLoggingToFile,
} = serverUtilsFunction();

// Initialize Express app
const app = express();
app.use(express.json());
app.use(express.urlencoded({extended: true}));


initConfigureApp(app);

// Passport
app.use(cookieParser());

app.use((req, res, next) => {
    // Token Cookie
    const token = req.cookies.token;
    if (token) {
        // If cookie exists, make token available to ALL .hbs files
        res.locals.token = {token: token};
    }
    next();
});

// Configure Passport
configurePassport(app, services);

// Setup routers
const homeR = homeRouter(error, webUi);
const usersR = usersRouter(error, webUi, webApi, userAuthMiddleware);
const competitionsR = competitionsRouter(error, webUi, webApi);
const groupsR = groupsRouter(error, webUi, webApi, userAuthMiddleware);
const apiPlayersR = apiPlayersRouter(error, webApi, userAuthMiddleware);

app.use(homeR);
app.use(usersR);
app.use(competitionsR);
app.use(groupsR);
app.use(apiPlayersR);

// Setup logging
const timestamp = new Date()
    .toISOString()
    .slice(0, 16)
    .replace("T", "_")
    .replace(/:/g, "-");
activateLoggingToFile(`./logs/foccacia-${timestamp}.log`);

// HandleBars
app.engine(
    "hbs",
    engine({
        extname: ".hbs",
        defaultLayout: "layout",
        layoutsDir: "views/layouts",
        helpers: {
            eq: (a, b) => a === b,
            add: (a, b) => a + b,
            contains: (str, substr) => str && str.toString().includes(substr)
        }
    })
);

app.set("view engine", "hbs");
app.use(express.static("public"));

// Start server
const PORT = process.env.PORT;
const server = app.listen(PORT, () => {
    utils.logInfo(`::STARTED::`);
    utils.logInfo(`Server running on port ${PORT}`, "foccacia-server");
    utils.logInfo(`Storage: ${serverState.dataScheme}`, "foccacia-server");
    utils.logInfo(`::LISTENING::`);
});

// Server error handler
server.on("error", (err) => {
    utils.logCritical(`Server error: ${err.message}`, "foccacia-server");
    if (err.code === "EADDRINUSE") {
        utils.logCritical(`Port ${PORT} already in use`, "foccacia-server");
        process.exit(1);
    }
});

// Graceful shutdown
const shutdown = (signal) => {
    utils.logInfo(`${signal} received: closing HTTP server`, "foccacia-server");
    server.close(() => {
        utils.logInfo("HTTP server closed", "foccacia-server");
        process.exit(0);
    });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
