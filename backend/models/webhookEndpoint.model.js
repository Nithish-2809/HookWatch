import mongoose from "mongoose";

const webhookEndpointSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100
    },
    token: {
        type: String,
        required: true,
        unique: true
    }
}, { timestamps: true });

const WebhookEndpoint = mongoose.model(
    "WebhookEndpoint",
    webhookEndpointSchema
);

export default WebhookEndpoint;