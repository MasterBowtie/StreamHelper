import { useState } from "react"
import Toggle from "./Toggle"
import Accordion from "./Accordion";
import { use } from "react";


export function CommandItem({command, disabled, onSave, saving=false}) {
    const [expand, setExpand] = useState(false)
    const [enabled, setEnabled] = useState(command.enabled);
    const [message, setMessage] = useState(command.message);

    // TODO: Toggle, edit
    return (
        <div className="container">
            <div className="command-header">
                <span 
                    className="cursor-pointer"
                    onClick={()=>setExpand(!expand)}
                    >
                {command.key}
                </span>
                <Toggle label="Enabled" value={enabled} onChange={() => setEnabled(!enabled)}/>
            </div>
            <Accordion expanded={expand}>
                <div className="flex items-start p-1">
                    <label>Message</label>
                    <textarea rows={4} className="grow h-auto resize-none" value={message} onChange={(e) => {setMessage(e.target.value)}}/>
                </div>
                <button
                            type="button"
                            onClick={onSave({key: command.key, message, isEnabled: enabled})}
                            disabled={
                                saving || !message.trim()
                            }
                            >
                            {saving ? "Saving": "Save"}
                        </button>
            </Accordion>
        </div>
    )
}