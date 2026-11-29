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

    return (
        <div>
            ChatBot page
            <AddCommand
                onSave={async (command) => {
                    await api.post("/api/settings/commands/create", command);
                    await loadCommands()
                }}
            />
            <div className="border-2 border-green-950 rounded-lg my-5">

            {commands.map(command => (<CommandItem command={command}/>))}
            </div>
        </div>
    )
}