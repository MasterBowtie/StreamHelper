import { useState } from "react";

export function AddCommand({onSave, disabled = false}) {
    const [expanded, setExpanded] = useState(false);
    const [key, setKey] = useState("");
    const [message, setMessage] = useState("");
    const [saving, setSaving] = useState(false);

    async function handleSave() {
        console.log("Saving!")
        const commandKey = key.trim().toLowerCase();
        const commandMessage = message.trim();

        if (!commandKey || !commandKey.startsWith("!") || !commandMessage) {
            console.error("It Broke!", commandKey, commandMessage)
            return;
        }

        try {
            setSaving(true);

            await onSave({
                key: commandKey,
                message: commandMessage
            });

            setKey("");
            setMessage("");
            setExpanded(false);
        } catch (error) {
            console.error("AddCommand error:", error);
        } finally {
            setSaving(false);
        }
    }

    function handleCancel() {
        setKey("");
        setMessage("");
        setExpanded(false);
    }



    return (
        <div className="border-2 border-green-950 rounded-lg overflow-hidden">
            <button
                type="button"
                disabled={disabled || saving}
                onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-2 text-left hover:bg-grey-100 dark:hover:bg-grey-800"
            >
                <span>{expanded? "-":"+"}</span>
                <span>Add Command</span>
            </button>

            {expanded && (
                <div className="block text-sm font-medium mb-1">
                    <div>
                        <label>
                            Command
                        </label>

                        <div className="flex">
                            <input
                                type="text"
                                value={key}
                                onChange={e => setKey(e.target.value)}
                                placeholder="command"
                                maxLength={100}
                                className="w-full rounded border-2 border-green-950 p-2 bg-transparent"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Message
                        </label>
                        <textarea 
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                            placeholder="Enter the bot's response..."
                            rows={3}
                            className="w-full border-2 rounded border-green-950"
                        />
                    </div>
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={saving}
                            className="px-3 py-2 rounded border-2 border-green-950"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={
                                saving || !key.trim() || !key.startsWith("!") || !message.trim()
                            }
                        >
                            {saving ? "Saving": "Save Command"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}