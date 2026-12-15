import WebhookEndpoint from "../models/webhookEndpoint.model.js";
import WebhookRequest from "../models/webhookRequest.model.js";
import crypto from "crypto";
import mongoose from "mongoose";

export const createEndpoint = async (req, res) => {
    try {
        const { name } = req.body;

        if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
            return res.status(400).json({
                success: false,
                message: "Endpoint name must contain 1-100 characters"
            });
        }

        const token = crypto.randomBytes(16).toString("hex");

        const endpoint = await WebhookEndpoint.create({
            owner: req.userId,
            name: name.trim(),
            token
        });

        return res.status(201).json({
            success: true,
            message: "Webhook endpoint created",
            data: endpoint
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create endpoint"
        });
    }
};


export const getEndpoints = async (req, res) => {
    try {
        const endpoints = await WebhookEndpoint.find({
            owner: req.userId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: endpoints
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch endpoints"
        });
    }
};


export const getEndpoint = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid endpoint ID"
            });
        }

        const endpoint = await WebhookEndpoint.findOne({
            _id: id,
            owner: req.userId
        });

        if (!endpoint) {
            return res.status(404).json({
                success: false,
                message: "Endpoint not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: endpoint
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch endpoint"
        });
    }
};


export const deleteEndpoint = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid endpoint ID"
            });
        }

        const endpoint = await WebhookEndpoint.findOneAndDelete({
            _id: id,
            owner: req.userId
        });

        if (!endpoint) {
            return res.status(404).json({
                success: false,
                message: "Endpoint not found"
            });
        }

        await WebhookRequest.deleteMany({
            endpoint: id
        });

        return res.status(200).json({
            success: true,
            message: "Endpoint deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete endpoint"
        });
    }
};