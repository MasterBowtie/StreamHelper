export function buildChatBotService({commandService}) {
    async function handleMessage(event, twitch) {
        const text = event.message.text;

        if (!text?.startsWith("!")) return;
        
        const [key] = text.trim().split(/\s+/);
        
        if (!key) {
            console.error("ChatBot Key:", key);
            return;
        }
        const message = await commandService.get(key.toLowerCase());
        
        if (message === null) {
            console.error("ChatBot message:", message.length)
            return;
        }
        
        await twitch.twitchApiClient.sendChatMessage(event.broadcaster_user_id, `${message}`)
        
        // const messages = message.split("\n").filter(message => message.trim().length > 0);
        // for (const m of messages) {
        // }
    }

    return {
        handleMessage,
    }
}