import { Router } from "express";

export default function homeRouter(error, webUi) {
    const router = Router();
    router.get("/", error.wrap(webUi.home));
    return router;
}