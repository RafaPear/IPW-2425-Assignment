import {Router} from "express";

export default function groupsRouter(error, webUi, webApi, userAuthMiddleware) {
    const router = Router();

    router.get("/groups", userAuthMiddleware, error.wrap(webUi.listAllGroups));
    router.get("/groups/create", userAuthMiddleware, error.wrap(webUi.getCreateGroup));
    router.post("/groups", userAuthMiddleware, error.wrap(webUi.createGroup));
    router.get("/groups/:groupId", userAuthMiddleware, error.wrap(webUi.getGroupDetails));
    router.get("/groups/:groupId/edit", userAuthMiddleware, error.wrap(webUi.getEditGroup));
    router.post("/groups/:groupId", userAuthMiddleware, error.wrap(webUi.editGroup));
    router.delete("/groups/:groupId", userAuthMiddleware, error.wrap(webUi.deleteGroup));
    router.post("/groups/:groupId/delete", userAuthMiddleware, error.wrap(webUi.deleteGroup));
    router.get("/groups/:groupId/add-player", userAuthMiddleware, error.wrap(webUi.getAddPlayer));
    router.post("/groups/:groupId/add-player", userAuthMiddleware, error.wrap(webUi.addPlayer));
    router.get("/groups/:groupId/remove-player", userAuthMiddleware, error.wrap(webUi.getRemovePlayer));
    router.post("/groups/:groupId/remove-player", userAuthMiddleware, error.wrap(webUi.removePlayer));

    router.post("/api/groups", userAuthMiddleware, error.wrap(webApi.createGroup));
    router.get("/api/groups", userAuthMiddleware, error.wrap(webApi.listAllGroups));
    router.get("/api/groups/:groupId", userAuthMiddleware, error.wrap(webApi.getGroupDetails));
    router.put("/api/groups/:groupId", userAuthMiddleware, error.wrap(webApi.editGroup));
    router.delete("/api/groups/:groupId", userAuthMiddleware, error.wrap(webApi.deleteGroup));

    return router;
}