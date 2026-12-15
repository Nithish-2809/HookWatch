import express from "express";
import { rateLimit } from "express-rate-limit";

import { captureRequest } from "../controllers/webhookRequest.controller.js";

const router = express.Router();

const webhookLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many webhook requests",
  },
});

router.all(
  "/:token",
  webhookLimiter,
  (req, res, next) => {
    const methods = [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "HEAD",
      "OPTIONS",
    ];

    if (!methods.includes(req.method)) {
      res.set("Allow", methods.join(", "));

      return res.status(405).json({
        success: false,
        message: "HTTP method not supported",
      });
    }

    const hasBody =
      Number(req.headers["content-length"]) > 0 ||
      Boolean(req.headers["transfer-encoding"]);

    if (hasBody && !req.is("application/json") && !req.is("text/plain")) {
      return res.status(415).json({
        success: false,
        message: "Only JSON and plain-text payloads are supported",
      });
    }

    next();
  },
  express.json({ limit: "1mb" }),
  express.text({ limit: "1mb" }),
  captureRequest,
);

export default router;
