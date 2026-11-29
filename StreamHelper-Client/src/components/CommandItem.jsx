import { useState } from "react"

export function CommandItem({command}) {
    const [expand, setExpand] = useState(false)

    // TODO: Toggle, edit
    return (
        <div className="border-2 border-green-950 m-1 rounded px-3 py-2 text-lg">
            {command.key}
        </div>
    )
}