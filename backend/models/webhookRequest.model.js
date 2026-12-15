import mongoose from "mongoose";

const webhookRequestSchema = new mongoose.Schema({
    endpoint: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "WebhookEndpoint",
        required: true
    },
    method: {
        type: String,
        required: true,
        enum: ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]
    },
    headers: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    body: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    },
    query: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    }
}, { timestamps: true });

webhookRequestSchema.index({
    endpoint: 1,
    createdAt: -1
});

const WebhookRequest = mongoose.model(
    "WebhookRequest",
    webhookRequestSchema
);

export default WebhookRequest;