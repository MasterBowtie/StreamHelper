import { twitchConfig } from "./twitchConfig.js";

function buildTwitchApiClient({
    tokenManager,
    services
}) {
    async function request(endpoint, options = {}) {
        const token = await tokenManager.getValidAccessToken();
        const clientId = await services.settingService.get("clientId", "twitch");

        if (clientId.success === false) return clientId;

        if (!token || token.success === false) {
            console.error("Error:", token.message);
            return {success: false, message: "No Access Token"};
        }
        try {

            const response = await fetch(`${twitchConfig.helix.baseUrl}${endpoint}`,
                {
                    ...options,
                    headers: {
                        'Authorization': `Bearer ${token.data.accessToken}`,
                        'Client-Id': clientId.data,
                        'Content-Type': 'application/json',
                        ...options.headers
                    }
                }
            );
        

            const data = await response.json();
            // console.log(data);

            if (!response.ok) {
                console.error("Twitch API Error:", data)
                return {
                    success: false,
                    ...data,
                }
                // throw new Error(`Twitch API Error: ${response.status} ${JSON.stringify(error)}`);
            }
            return {
                success: true,
                ...data
            };
        } catch (error) {
            console.error("Twitch API Request Failed:", error);

            return {
                success: false,
                message: error.message,
                error: error.cause?.code ?? "NETWORK_ERROR"
            }
        }
    }

    async function getCurrentUser() {
        const result = await request('/users');

        console.log("Current User:" , result);

        return result.data[0] ?? null
    }

    async function createEventSubSubscription({
        type,
        version,
        condition,
        sessionId
    }) {

        return await request(
            '/eventsub/subscriptions',
            {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    type,
                    version,
                    condition,
                    transport: {
                        method: 'websocket',
                        session_id: sessionId
                    }
                })
            }
        )
    }

    async function getEventSubSubscriptions() {
        return request('/eventsub/subscriptions');
    }

    async function getStream(userId) {
        // console.log("GET STREAM", userId);
        const result = await request(`/streams?user_id=${userId}`);

        return result;
    }

    async function getChannelInformation(userId) {
        // const result = await request(`/channels?broadcaster_id=${userId}`);

        // console.log("Channel Info:" , result);
        // return result.data[0] ?? null;
    }

    async function getFollowers(broadcasterId, cursor=null) {
        let endpoint = `/channels/followers?broadcaster_id=${broadcasterId}`;

        if (cursor) {
            endpoint += `&after=${cursor}`;
        }

        return await request(endpoint);
    }

    async function getSubscribers(broadcasterId, cursor=null) {
        let endpoint = `/subscriptions?broadcaster_id=${broadcasterId}`;

        if (cursor) {
            endpoint += `&after=${cursor}`;
        }

        return await request(endpoint);
    }

    async function getBadges(broadcasterId) {
        const global = await request(
            "/chat/badges/global"
        );

        const channel = await request(
                `/chat/badges?broadcaster_id=${broadcasterId}`
            );

        // console.log("Badges:", channel);
        if (!channel.success) {
            return [];
        }

        return [...global.data, ...channel.data];
    }

    async function getEmotes(broadcasterId) {
        const global = await request(
            "/chat/emotes/global"
        );

        const channel = await request(
            `/chat/emotes?broadcaster_id=${broadcasterId}`
        )

        // console.log("Emotes:", channel);
        if (!channel.success) {
            return [];
        }

        return [...global.data, ...channel.data];
    }

    async function sendChatMessage(broadcasterId, message, replyParentMessageId = null) {
        if (!broadcasterId) {
            console.error(`sendChatMessage: broadcasterId is required`);
            return;
        }

        if (!message?.trim()) {
            console.error(`sendChatMessage: Chat message cannot be empty`);
            return;
        }

        if (message.length > 500) {
            console.error(`sendChatMessage: Chat message cannot exceed 500 characters`);
        }

        const body = {
            broadcaster_id: broadcasterId,
            sender_id: broadcasterId,
            message
        };

        if (replyParentMessageId) {
            body.reply_parent_message_id = replyParentMessageId;
        }

        request("/chat/messages", {
            method: "POST",
            body: JSON.stringify(body)
        }).then(result => {
            if (!result.success) {
                console.error("SendChatMessage:", result);
                return;
            }
            const sent = result.data?.[0];

            if (!sent?.is_sent) {
                console.error("Chat message was not sent", sent?.drop_reason);
            }
        })
    }

    return {
        getCurrentUser,
        createEventSubSubscription,
        getEventSubSubscriptions,
        getStream,
        getChannelInformation,
        getFollowers,
        getSubscribers,
        getBadges,
        getEmotes,
        sendChatMessage,
    }
}

export {
    buildTwitchApiClient
}