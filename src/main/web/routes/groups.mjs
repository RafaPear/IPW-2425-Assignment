import { Router } from "express";

export default function groupsRouter(error, webUi, webApi, userAuthMiddleware) {
    const router = Router();

    router.get("/groups", userAuthMiddleware, error.wrap(webUi.listAllGroups));
    router.get("/groups/:groupId", userAuthMiddleware, error.wrap(webUi.listAllGroups));
    router.post("/api/groups", userAuthMiddleware, error.wrap(webApi.createGroup));
    router.get("/api/groups", userAuthMiddleware, error.wrap(webApi.listAllGroups));
    router.get("/api/groups/:groupId", userAuthMiddleware, error.wrap(webApi.getGroupDetails));
    router.put("/api/groups/:groupId", userAuthMiddleware, error.wrap(webApi.editGroup));
    router.delete("/api/groups/:groupId", userAuthMiddleware, error.wrap(webApi.deleteGroup));

    return router;
}