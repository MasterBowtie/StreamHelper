import {useState} from "react";

export function Scripture() {
    const [date, setDate] = useState(new Date());
    const api = useApi();

    return (
        <div className="container">
            <h1>Scripture Settings</h1>

        </div>
    )


}