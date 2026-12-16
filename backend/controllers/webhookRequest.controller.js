import WebhookEndpoint from "../models/webhookEndpoint.model.js";
import WebhookRequest from "../models/webhookRequest.model.js";
import mongoose from "mongoose";

export const captureRequest = async (req, res) => {
  try {
    const { token } = req.params;

    const endpoint = await WebhookEndpoint.findOne({ token });

    if (!endpoint) {
      return res.status(404).json({
        success: false,
        message: "Webhook endpoint not found",
      });
    }

    const headers = { ...req.headers };

    // Hide sensitive headers
    const sensitiveHeaders = [
      "authorization",
      "cookie",
      "proxy-authorization",
      "x-api-key",
      "x-csrf-token",
      "x-xsrf-token",
      "x-gitlab-token",
      "x-hub-signature",
      "x-hub-signature-256",
      "stripe-signature",
      "x-forwarded-for",
      "x-real-ip",
    ];

    for (const header of sensitiveHeaders) {
      if (headers[header]) {
        headers[header] = "[REDACTED]";
      }
    }

    const request = await WebhookRequest.create({
      endpoint: endpoint._id,
      method: req.method,
      headers,
      body: req.body ?? null,
      query: req.query,
    });

    try {
      const io = req.app.get("io");

      io.to(`user:${endpoint.owner}`).emit("webhook:received", {
        endpointId: endpoint._id,
        requestId: request._id,
        method: request.method,
        createdAt: request.createdAt,
      });
    } catch (error) {
      console.error("Socket emission failed:", error.message);
    }

    return res.status(200).json({
      success: true,
      message: "Webhook request captured",
      data: {
        requestId: request._id,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to capture webhook request",
    });
  }
};

export const getRequests = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid endpoint ID",
      });
    }

    const endpoint = await WebhookEndpoint.findOne({
      _id: id,
      owner: req.userId,
    });

    if (!endpoint) {
      return res.status(404).json({
        success: false,
        message: "Endpoint not found",
      });
    }

    const requests = await WebhookRequest.find({
      endpoint: id,
    })
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch requests",
    });
  }
};

export const getRequest = async (req, res) => {
  try {
    const { id, requestId } = req.params;

    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(requestId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ID",
      });
    }

    const endpoint = await WebhookEndpoint.findOne({
      _id: id,
      owner: req.userId,
    });

    if (!endpoint) {
      return res.status(404).json({
        success: false,
        message: "Endpoint not found",
      });
    }

    const request = await WebhookRequest.findOne({
      _id: requestId,
      endpoint: id,
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch request",
    });
  }
};
