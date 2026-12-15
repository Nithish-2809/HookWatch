import express from "express";
import protect from "../middleware/auth.middleware.js";

import {
    createEndpoint,
    getEndpoints,
    getEndpoint,
    deleteEndpoint
} from "../controllers/webhookEndpoint.controller.js";

const router = express.Router();

router.use(protect);

router.post("/", createEndpoint);
router.get("/", getEndpoints);
router.get("/:id", getEndpoint);
router.delete("/:id", deleteEndpoint);

export default router;