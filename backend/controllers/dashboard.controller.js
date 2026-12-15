import WebhookEndpoint from "../models/webhookEndpoint.model.js";
import WebhookRequest from "../models/webhookRequest.model.js";

export const getDashboardStats = async (req, res) => {
    try {
        const endpoints = await WebhookEndpoint.find({
            owner: req.userId
        }).select("_id");

        const endpointIds = endpoints.map(endpoint => endpoint._id);

        const filter = {
            endpoint: { $in: endpointIds }
        };

        // Today's starting time (UTC)
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        // Starting date for the last 7 days
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

        const totalEndpoints = endpoints.length;

        const totalRequests = await WebhookRequest.countDocuments(
            filter
        );

        const requestsToday = await WebhookRequest.countDocuments({
            ...filter,
            createdAt: { $gte: today }
        });

        // Request activity over the last 7 days
        const activity = await WebhookRequest.aggregate([
            {
                $match: {
                    ...filter,
                    createdAt: { $gte: sevenDaysAgo }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$createdAt"
                        }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            },
            {
                $project: {
                    _id: 0,
                    date: "$_id",
                    count: 1
                }
            }
        ]);

        // Include dates with zero requests
        const activityData = [];

        for (let i = 0; i < 7; i++) {
            const date = new Date(sevenDaysAgo);
            date.setUTCDate(date.getUTCDate() + i);

            const dateString = date.toISOString().split("T")[0];

            const existing = activity.find(
                item => item.date === dateString
            );

            activityData.push({
                date: dateString,
                count: existing ? existing.count : 0
            });
        }

        // HTTP method distribution
        const methodDistribution = await WebhookRequest.aggregate([
            {
                $match: filter
            },
            {
                $group: {
                    _id: "$method",
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { count: -1 }
            },
            {
                $project: {
                    _id: 0,
                    method: "$_id",
                    count: 1
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            data: {
                totalEndpoints,
                totalRequests,
                requestsToday,
                activity: activityData,
                methodDistribution
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics"
        });
    }
};