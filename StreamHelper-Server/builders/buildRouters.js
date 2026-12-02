import { buildAuthRouter } from "../routers/twitch/authRouter.js";
import { buildMainRouter } from "../routers/mainRouter.js";
import { buildSettingsRouter } from "../routers/settingsRouter.js";
import { buildTwitchRouter } from "../routers/twitch/twitchRouter.js";
import { buildEventSubRouter } from "../routers/twitch/eventSubRouter.js";
import { buildHouseRouter } from "../routers/houseRouter.js";
import { buildCommandsRouter } from "../routers/commandRouter.js";
import { buildScriptureRouter } from "../routers/scriptureRouter.js";

export function buildRouters(components) {
    const authRouter = buildAuthRouter(components);
    const eventSubRouter = buildEventSubRouter(components);

    const twitchRouter = buildTwitchRouter(components, authRouter, eventSubRouter);

    
    const commandRouter = buildCommandsRouter(components)
    const settingsRouter = buildSettingsRouter(components, commandRouter);
    const scriptureRouter = buildScriptureRouter(components);
    const houseRouter = buildHouseRouter(components);

    const mainRouter = buildMainRouter(components);

    return {
        eventSubRouter,
        authRouter,
        twitchRouter,
        scriptureRouter,
        commandRouter,
        settingsRouter,
        mainRouter,
        houseRouter
    }
}