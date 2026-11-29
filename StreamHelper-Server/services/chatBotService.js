export function buildChatBotService({commandService}) {
    async function handleMessage(event, twitch) {
        const text = event.message.text;

        if (!text?.startsWith("!")) return;

        const [key] = text.slice(1).trim().split(/\s+/);

        if (!key) return;

        const message = await commandService.get(key.toLowerCase());
        
        if (!message) return;

        twitch.twitchApiClient.sendChatMessage(event.broadcaster_user_id, message)
    }

    return {
        handleMessage,
    }
}