import express from "express";
import dotenv from "dotenv";

// Project Imports
import webApi from "./api/foccacia-routes.mjs";
import error from "./error/foccacia-error.mjs";
import utils from "./utils/foccacia-utils.mjs";
import serverUtils from "./foccacia-server-utils.mjs";

const { initConfigureApp, adminAuthMiddleware, userAuthMiddleware } = serverUtils;

dotenv.config({ quiet: true });

const app = express();
app.use(express.json());

initConfigureApp(app);

// ---- Information Routes ----
app.get("/competitions", error.wrap(webApi.getCompetitions));
app.get("/competitions/:competitionCode/teams", error.wrap(webApi.getTeams));

// ---- User Routes ----
app.post("/users", error.wrap(webApi.createUser));
app.delete("/users", userAuthMiddleware, error.wrap(webApi.deleteUser));
app.get("/users", adminAuthMiddleware, error.wrap(webApi.getAllUsers));

// ---- Group Routes ----
app.post("/groups", userAuthMiddleware, error.wrap(webApi.createGroup))
app.put("/groups/:groupId", userAuthMiddleware, error.wrap(webApi.editGroup))
app.get("/groups/:groupId", userAuthMiddleware, error.wrap(webApi.getGroupDetails))
app.get("/groups", userAuthMiddleware, error.wrap(webApi.listAllGroups))
app.delete("/groups/:groupId", userAuthMiddleware, error.wrap(webApi.deleteGroup))

// ---- Player Routes ----
app.post("/groups/:groupId/:playerId", userAuthMiddleware, error.wrap(webApi.addPlayer))
app.delete("/groups/:groupId/:playerId", userAuthMiddleware, error.wrap(webApi.removePlayer))
    
// Server Start
const PORT = process.env.PORT;
app.listen(PORT, () => {
    utils.logInfo(`::RUNNING:: on port ${PORT}`, "foccacia-server");
});
