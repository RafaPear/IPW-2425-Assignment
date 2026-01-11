import { Router } from "express";
import passport from "passport";

export default function usersRouter(error, webUi, webApi, adminAuthMiddleware, userAuthMiddleware) {
    const router = Router();

    router.get("/logIn", error.wrap(webUi.getLogIn));
    router.post("/users", error.wrap(webUi.createUser));
    
    // Custom login route with error handling
    router.post("/logIn", (req, res, next) => {
        passport.authenticate('local', (err, user, info) => {
            if (err) {
                return res.render("users/logIn", { error: "An error occurred during authentication" });
            }
            if (!user) {
                return res.render("users/logIn", { error: info?.message || "Invalid username or token" });
            }
            req.logIn(user, (loginErr) => {
                if (loginErr) {
                    return res.render("users/logIn", { error: "Failed to establish session" });
                }
                return webUi.postLogIn(req, res);
            });
        })(req, res, next);
    });
    
    router.post("/logout", error.wrap(webUi.postLogOut));

    router.get("/profile", userAuthMiddleware, error.wrap(webUi.getProfile));
    router.post("/profile/update-password", userAuthMiddleware, error.wrap(webUi.postUpdatePassword));

    router.post("/api/users", error.wrap(webApi.createUser));
    router.get("/api/users", adminAuthMiddleware, error.wrap(webApi.getAllUsers));
    router.delete("/api/users", userAuthMiddleware, error.wrap(webApi.deleteUser));

    return router;
}