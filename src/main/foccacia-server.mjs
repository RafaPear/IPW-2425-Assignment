import express from "express";
import swaggerUi from "swagger-ui-express";
import fs from "fs";
import yaml from "js-yaml";
import dotenv from "dotenv";
import webApi from "./api/foccacia-routes.mjs";
import error from "./error/foccacia-error.mjs";
import utils from "./utils/foccacia-utils.mjs";

dotenv.config({ quiet: true });

const app = express();
app.use(express.json());

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({
            error: 'Invalid JSON format',
            cause: err.message
        });
    }

    // other errors
    return res.status(500).json({
        error: 'Internal error'
    });
});

try {
    const swaggerDocument = yaml.load(
        fs.readFileSync("./docs/foccacia-api-spec-updated.yaml", "utf8")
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

// ---- Information Routes ----
app.get("/competitions", error.wrap(webApi.getCompetitions));
app.get("/competitions/:competitionCode/teams", error.wrap(webApi.getTeams));

// ---- User Routes ----
app.post("/users", error.wrap(webApi.createUser));
app.delete("/users", utils.userAuthMiddleware, error.wrap(webApi.deleteUser));
app.get("/users", utils.adminAuthMiddleware, error.wrap(webApi.getAllUsers));

// ---- Group Routes ----
app.post("/groups", utils.userAuthMiddleware, error.wrap(webApi.createGroup))
app.put("/groups/:groupId", utils.userAuthMiddleware, error.wrap(webApi.editGroup))
app.get("/groups/:groupId", utils.userAuthMiddleware, error.wrap(webApi.getGroupDetails))
app.get("/groups", utils.userAuthMiddleware, error.wrap(webApi.listAllGroups))
app.delete("/groups/:groupId", utils.userAuthMiddleware, error.wrap(webApi.deleteGroup))

// ---- Player Routes ----
app.post("/groups/:groupId/:playerId", utils.userAuthMiddleware, error.wrap(webApi.addPlayer))
app.delete("/groups/:groupId/:playerId", utils.userAuthMiddleware, error.wrap(webApi.removePlayer))
    
// Server Start
const PORT = process.env.PORT;
app.listen(PORT, () => {
    utils.logInfo(`::RUNNING:: on port ${PORT}`, "foccacia-server");
});
