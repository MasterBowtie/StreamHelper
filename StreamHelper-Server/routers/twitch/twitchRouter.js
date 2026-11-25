import { Router } from "express";

export function buildTwitchRouter(components, authRouter, eventSubRouter) {
    const router = Router();

    router.get('/', (req, res)=> {
        res.send(components.twitch.getStatus());
    })
    // Public auth Routes
    router.use("/auth", authRouter);

    router.use('/eventSub', eventSubRouter);

    router.get("/status", (req, res) => {
        res.send(components.twitch.getStatus())
    })

    router.get("/follows", async (req, res) => {
        const broadcaster = components.twitch.getStatus().broadcaster;
        let cursor = null;
        let follows = [];

        const fakeMessage = {
            subscription: {
                type: "channel.follow"
            }
        }

        do {
            const result = await components.twitch.twitchApiClient.getFollowers(broadcaster.twitchId, cursor);
            for (let followData of result.data) {
                follows.push(followData.user_name)
                fakeMessage.subscription.created_at = followData.followed_at;
                fakeMessage.event = {...followData};

                await components.events.eventDispatcher.dispatch({payload: fakeMessage});
            }

            cursor = result.pagination?.cursor ?? null;
        } while (cursor);

        // console.log(components.twitch.twitchApiClient.getFollowers()
        res.send({follows});
    })

    router.get("/subscribers", async(req, res) => {
        const broadcaster = components.twitch.getStatus().broadcaster;
        let cursor = null;
        let subs = [];

        const fakeMessage = {
            subscription: {
                type: "channel.subscribe"
            }
        }

        do {
            const result = await components.twitch.twitchApiClient.getSubscribers(broadcaster.twitchId, cursor);
            for (let followData of result.data) {
                subs.push(followData)
                fakeMessage.subscription.created_at = new Date().toISOString();
                fakeMessage.event = {...followData};
                // subs.push(fakeMessage);

                await components.events.eventDispatcher.dispatch({payload: fakeMessage});
            }

            cursor = result.pagination?.cursor ?? null;
        } while (cursor);

        // console.log(components.twitch.twitchApiClient.getFollowers()
        res.send({subs});
    })

    router.get("/stream", async (req, res) => {
        const clientId = components.twitch.getStatus().broadcaster;
        console.log("ROUTER", clientId.twitchId);
        
        const stream = await components.twitch.twitchApiClient.getStream(clientId.twitchId);
        res.send(stream);

        var activeStream = await components.db.streamRepository.findActive();
        console.log("GET ACTIVE", activeStream)
        if (!activeStream) {
            // await components.db.streamRepository.startStream(stream);
            console.log("Hello! Stream is online!");
            // await websocket.notifier.notify(EVENTS.TWITCH.ALERTS.ONLINE);
        }
    })

    router.post("/reset", async (req, res) => {
        await components.events.disconnect();

        const twitchResult = await components.twitch.initialize();

        if (!twitchResult.authenticated) {
            return res.status(400).json({
                success: false,
                message: "Unable to restore Twitch authentication"
            });
        }

        const eventResult = await components.events.initialize();

        if (!eventResult.success) {
            return res.status(400).json({
                success: false,
                message: "Twitch authenticated, but EventSub failed to reconnect"
            });
        }

        return res.json({
            success: true,
            message: "Twitch connection reset successfully"
        })
    })
    
    return router;
}