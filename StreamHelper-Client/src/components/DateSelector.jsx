import { useEffect } from "react"

export function DateSelector({onChange, value}) {

    useEffect(() => {
        console.log(value ? new Date(value).toISOString().slice(0,10): new Date().toISOString().split("T")[0])
    }, [value])

    return (
        <div className="date-selector">
            <input 
                type="date"
                value={value ? new Date(value).toISOString().slice(0,10): new Date().toISOString().split("T")[0]}
                onChange={(e) => onChange?.(e.target.value)}
            />
        </div>
    )
}