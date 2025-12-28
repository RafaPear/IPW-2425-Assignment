import express from "express";
import { engine } from "express-handlebars";
import expressSession from "express-session";
import passport from "passport";
import LocalStrategy from "passport-local";
import cookieParser from 'cookie-parser';
import dotenv from "dotenv";

import webapiFunction from "./web/api/foccacia-routes.mjs";
import webuiFunction from "./web/ui/foccacia-site.mjs";
import servicesFunction from "./Services/foccacia-logic.mjs";
import serverUtilsFunction from "./foccacia-server-utils.mjs";
import memData from "./Data/foccacia-mem-data.mjs";
import dbData from "./Data/foccacia-db-data.mjs";
import error from "./error/foccacia-error.mjs";
import utils from "./utils/foccacia-utils.mjs";

import homeRouter from "./web/routes/home.mjs";
import usersRouter from "./web/routes/users.mjs";
import competitionsRouter from "./web/routes/competitions.mjs";
import groupsRouter from "./web/routes/groups.mjs";
import apiPlayersRouter from "./web/routes/apiPlayers.mjs";

dotenv.config({ quiet: true });

let DATA_SHEME = process.env.DATA;
const secret = process.env.SECRET;

process.on("exit", (code) =>
  console.log(`\n[EXIT] Process exiting with code: ${code}`)
);
process.on("beforeExit", (code) =>
  console.log(`\n[BEFORE EXIT] Process about to exit with code: ${code}`)
);

// Elasticsearch index mappings
const INDEX_MAPPINGS = {
  users: {
    username: { type: "keyword" },
    token: { type: "keyword" },
    groupAmount: { type: "integer" },
  },
  groups: {
    token: { type: "keyword" },
    id: { type: "integer" },
    name: { type: "text" },
    description: { type: "text" },
    competition: { type: "keyword" },
    year: { type: "integer" },
    players: { type: "object", enabled: false },
  },
};

// Get data source based on configuration
async function getData(scheme) {
  if (scheme !== "db") {
    if (scheme === "mem") utils.logInfo("Using in-memory storage", "getData");
    else
      utils.logWarning(
        "Undefined data type in '.env'. Falling back to memData"
      );
    return memData;
  }

  try {
    const DB_HOST = process.env.DB_HOST;

    if (!DB_HOST) throw new Error("DB_HOST not defined");

    const healthResponse = await fetch(
      `${DB_HOST}/_cluster/health?wait_for_status=yellow&timeout=20s`,
      {
        headers: { "Content-Type": "application/json" },
      }
    );

    if (!healthResponse.ok) {
      const body = await healthResponse.json();
      const message = body?.error ?? "Unknown Elasticsearch error";

      throw new Error(
        `Health check failed (${healthResponse.status}): \n ${message}`
      );
    }

    const healthData = await healthResponse.json();
    utils.logInfo(
      `Database connected - Status: ${healthData.status}`,
      "getData"
    );

    await initializeElasticsearchIndices(DB_HOST);
    utils.logInfo("Elasticsearch indices initialized", "getData");
    return dbData;
  } catch (err) {
    utils.logWarning(
      `Database error: ${err.message}. \n Falling back to memData`
    );
    DATA_SHEME = "mem";
    return memData;
  }
}

// Initialize Elasticsearch indices
async function initializeElasticsearchIndices(dbHost) {
  for (const [index, properties] of Object.entries(INDEX_MAPPINGS)) {
    const checkResponse = await fetch(`${dbHost}/${index}`, {
      method: "HEAD",
      headers: { "Content-Type": "application/json" },
    });

    if (checkResponse.status === 404) {
      const createResponse = await fetch(`${dbHost}/${index}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mappings: { properties } }),
      });

      if (!createResponse.ok) {
        throw new Error(
          `Failed to create index ${index}: ${await createResponse.text()}`
        );
      }
      utils.logInfo(`Created index: ${index}`, "initElasticsearch");
    } else if (checkResponse.ok) {
      utils.logInfo(`Index exists: ${index}`, "initElasticsearch");
    } else {
      throw new Error(
        `Unexpected status ${checkResponse.status} for index ${index}`
      );
    }
  }
}

// Initialize data layer and services
const data = await getData(DATA_SHEME);
const services = await servicesFunction(data);
const webApi = webapiFunction(services);
const webUi = webuiFunction(services);
const {
  initConfigureApp,
  adminAuthMiddleware,
  userAuthMiddleware,
  activateLoggingToFile,
} = serverUtilsFunction(webApi);

// Initialize Express app
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup routers
const homeR = homeRouter(error, webUi);
const usersR = usersRouter(error, webUi, webApi, adminAuthMiddleware, userAuthMiddleware);
const competitionsR = competitionsRouter(error, webUi, webApi);
const groupsR = groupsRouter(error, webUi, webApi, userAuthMiddleware);
const apiPlayersR = apiPlayersRouter(error, webApi, userAuthMiddleware);


initConfigureApp(app);

// Passport
app.use(cookieParser());

// Put in server utils!!
app.use((req, res, next) => {
    const token = req.cookies.token; // Read cookie named 'user'
    if (token) {
      // If cookie exists, make user available to ALL .hbs files
        res.locals.token = { token: token };
    }
    next();
});

app.use(
  expressSession({
    secret: `${secret}`,
    resave: true,
    saveUninitialized: true,
    cookie: {
      maxAge: 1000 * 24 * 60 * 60, // Cookie that lasts 1 day.
    },
  })
);
app.use(passport.initialize());
app.use(passport.session());
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

// Middleware to make user available in templates
app.use((req, res, next) => {
    res.locals.user = req.user;
    next();
});

// Local Strategy for token-based authentication
passport.use(new LocalStrategy({
  passwordField: 'token'
}, async (username, token, done) => {
  try {
    const userExists = await services.authUser(token);
    if (userExists) {
      return done(null, { username: username, token: token })
    } else {
      return done(null, false, { message: 'Invalid token' });
    }
  } catch (err) {
    return done(null, false, { message: err.message });
  }
}));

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
  })
);

app.set("view engine", "hbs");
app.use(express.static("public"));

// Start server
const PORT = process.env.PORT;
const server = app.listen(PORT, () => {
  utils.logInfo(`::STARTED::`);
  utils.logInfo(`Server running on port ${PORT}`, "foccacia-server");
  utils.logInfo(`Storage: ${DATA_SHEME}`, "foccacia-server");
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
