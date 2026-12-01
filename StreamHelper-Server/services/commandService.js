export function buildCommandsService({db}) {
    const cache = new Map();

    const initialize = load;

    async function load() {
        const data = await db.commandRepository.getAll()

        cache.clear();

        for (const command of data) {
            cache.set(command.command_key, {message: command.command_message, enabled: command.is_enabled})
        }

        return {success: true};
    }

    function getAll() {
        const results = []

        for (const key of cache.keys()) {
            results.push({key, ...cache.get(key)});
        }

        return results;

        // Alternate version
        return Array.from(cache, ([key, value]) => ({
            key, ...value
        }))
    }

    function get(key) {
        // console.log("CommandService:", key);
        const command = cache.get(key);

        if (!command || !command.enabled) {
            return null;
        }
        return command.message;
    }

    async function update(key, message, isEnabled) {
        const command = cache.get(key);

        if (!command) {
            return {
                success: false,
                message: "Unknown command"
            };
        }

        const results = await db.commandRepository.updateCommand({key, message, isEnabled});
        
        if (!results) return { success: false, message: "Unable to save to Database"};
        command.message = message;
        command.enabled = isEnabled;

        return {success: true}; 
    }

    async function create(key, message) {
        const results = await db.commandRepository.createCommand({key, message});

        if (!results) return { success: false, message: "Unable to save to Database"};

        cache.set(key, {message, enabled: true});
    }

    return {
        initialize,
        load,
        getAll,
        get,
        update,
        create,
    }
}