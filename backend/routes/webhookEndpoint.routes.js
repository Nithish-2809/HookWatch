import express from "express";
import protect from "../middleware/auth.middleware.js";

import {
    createEndpoint,
    getEndpoints,
    getEndpoint,
    deleteEndpoint
} from "../controllers/webhookEndpoint.controller.js";
import {
    getRequests,
    getRequest
} from "../controllers/webhookRequest.controller.js";

const router = express.Router();

router.use(protect);

router.post("/", createEndpoint);
router.get("/:id/requests", getRequests);
router.get("/:id/requests/:requestId", getRequest);
router.get("/", getEndpoints);
router.get("/:id", getEndpoint);
router.delete("/:id", deleteEndpoint);


export default router;