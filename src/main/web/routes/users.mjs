import { Router } from "express";
import passport from "passport";

export default function usersRouter(error, webUi, webApi, adminAuthMiddleware, userAuthMiddleware) {
    const router = Router();

    router.get("/logIn", error.wrap(webUi.getLogIn));
    router.post("/users", error.wrap(webUi.createUser));
    router.post("/logIn", passport.authenticate('local', { failureRedirect: '/logIn' }), error.wrap(webUi.postLogIn));
    router.post("/logout", error.wrap(webUi.postLogOut));

    router.post("/api/users", error.wrap(webApi.createUser));
    router.get("/api/users", adminAuthMiddleware, error.wrap(webApi.getAllUsers));
    router.delete("/api/users", userAuthMiddleware, error.wrap(webApi.deleteUser));

    return router;
}