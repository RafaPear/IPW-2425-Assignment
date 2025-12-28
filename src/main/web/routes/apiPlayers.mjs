import { Router } from "express";

export default function apiPlayersRouter(error, webApi, userAuthMiddleware) {
    const router = Router();
    router.post("/api/groups/:groupId/:playerId", userAuthMiddleware, error.wrap(webApi.addPlayer));
    router.delete("/api/groups/:groupId/:playerId", userAuthMiddleware, error.wrap(webApi.removePlayer));
    return router;
}