import { useState, useEffect } from "react";
import { useApi } from "../utils/api";
import { AddCommand } from "../components/AddCommand.jsx";
import { CommandItem } from "../components/CommandItem.jsx";

export function ChatBot() {
    const [commands, setCommands] = useState([]);
    const api = useApi();

    useEffect(()=> {
        loadCommands();
    }, [])

    async function loadCommands() {
        api.get("/api/settings/commands/all").then(res => {
            setCommands(res);
        })
    }

    async function saveCommand({key, message, isEnabled}) {
        api.post("/api/settings/commands/update", {key, message, isEnabled}).then(res =>{
            console.log(res);
            return res?.success || false;
        })
    }

    return (
        <div>
            <AddCommand
                onSave={async (command) => {
                    await api.post("/api/settings/commands/create", command);
                    await loadCommands()
                }}
            />
            <h2>Commands:</h2>
            <div className="container list">
                {commands.map(command => (<CommandItem key={command.key} command={command} onSave={saveCommand}/>))}
            </div>
        </div>
    )
}