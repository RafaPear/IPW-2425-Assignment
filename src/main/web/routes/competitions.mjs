import { Router } from "express";

export default function competitionsRouter(error, webUi, webApi) {
    const router = Router();
    router.get("/competitions", error.wrap(webUi.getCompetitions));
    router.get("/competitions/:competitionCode/teams", error.wrap(webUi.getTeams));
    router.get("/competitions/:competitionCode/teams/:teamId", error.wrap(webUi.getTeam));
    router.get("/api/competitions", error.wrap(webApi.getCompetitions));
    router.get("/api/competitions/:competitionCode/teams", error.wrap(webApi.getTeams));
    return router;
}
