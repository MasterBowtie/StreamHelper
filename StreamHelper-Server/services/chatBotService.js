export function buildChatBotService({commandService}) {
    async function handleMessage(event, twitch) {
        const text = event.message.text;

        if (!text?.startsWith("!")) return;
        
        const [key] = text.trim().split(/\s+/);
        
        if (!key) {
            console.error("ChatBot Key:", key);
            return;
        }
        var message = await commandService.get(key.toLowerCase());
        
        if (message === null) {
            console.error("ChatBot message:", message?.length)
            return;
        }

        switch (key) {
            case "!help":
                const list = [];
                const commands = commandService.getAll();
                for (const c of commands) {
                    c.enabled && list.push(c.key);
                }
                message = message.replace(`{{command_keys}}`, list.join(", "))
                break;
            case "!scripture":
                // Stuff goes here
                break;     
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