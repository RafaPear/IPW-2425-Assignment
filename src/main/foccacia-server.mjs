import express from "express";
import swaggerUi from "swagger-ui-express";
import fs from "fs";
import yaml from "js-yaml";
import dotenv from "dotenv";
import webApi from "./api/foccacia-routes.mjs";
import errorSheet, { wrap } from "./error/foccacia-error.mjs";

dotenv.config({ quiet: true });

const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

function adminAuthMiddleware(req, res, next) {
    const token = req.headers["authorization"];
    if (token !== ADMIN_TOKEN) {
        res.status(401).send("Unauthorized");
    } else {
        next();
    }
}

async function userAuthMiddleware(req, res, next) {
    try {
        req.headers["authorization"]
        const token = req.headers["authorization"];
        const authenticated = await webApi.authUser(token);
        if (authenticated === false) {
            console.log("Unauthorized user access attempt.");
            res.status(401).send("Unauthorized");
        } else {
            next();
        }
    } catch (err) {
        errorSheet.ErrorMap(
            err, 
            res,
            400,
            "Bad Request",
            "Invalid or missing authentication parameters"
        );
    }
}

const app = express();
app.use(express.json());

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

app.get("/competitions", wrap(webApi.getCompetitions));

app.get("/competitions/:competitionCode/teams", wrap(webApi.getTeams));

app.post("/users", wrap(webApi.createUser));
app.delete("/users", userAuthMiddleware, wrap(webApi.deleteUser));
app.get("/users", adminAuthMiddleware, wrap(webApi.getAllUsers));

app.post("/groups", userAuthMiddleware, wrap(webApi.createGroup))
//app.put("/groups/:groupId", userAuthMiddleware, wrap(webApi.editGroup)) // GARANTIR INDEPOTÊNCIA
//app.get("/groups/:groupId", webApi.getGroupDetails)
//app.get("/groups", webApi.listAllGroups)
//app.delete("/groups/:groupId", webApi.deleteGroup)

app.post("/groups/:groupId/players", userAuthMiddleware, wrap(webApi.addPlayer))
//app.delete("/groups/:groupId/players/:playerId", userAuthMiddleware, wrap(webApi.removePlayer))
    
// Server Start
const PORT = process.env.PORT;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
