import { useEffect } from "react";
import { useRef } from "react"
import { useApi } from "../utils/api.js";
import { useState } from "react";
import { DateSelector } from "./DateSelector.jsx";
import Button from "./Button.jsx";

export function Scripture() {
    const api = useApi();
    const [scriptures, setScriptures] = useState([]);
    const [collections, setCollections] = useState([]);
    const [original, setOriginal] = useState({})
    const [active, setActive] = useState({});
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [saving, setSaving] = useState("stale");
    const textareaRef = useRef(null);


    useEffect(() => {
        api.get("/api/scripture/collection/all").then(res => {
            setCollections(res);
            // console.log(res);
        })

        return () => {setScriptures([])};
    }, [])

    useEffect(() => {
        if (!date) {
            return setDate(new Date().toISOString().split("T")[0]);
        }

        api.get(`/api/scripture/date/${date}`).then(res => {
            if (res.error) return setScriptures([]);
            setScriptures(res);
            console.log(res);
        })
    },[date])

    useEffect(()=> {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    },[active?.body])

    useEffect(()=> {
        for (const key of Object.keys(active)) {
            if (active[key] !== original[key]) {
                setSaving("changed");
                return;
            }
        }
        setSaving("stale");
    }, [active])

    function changeDate(value) {
        setDate(value);
        if (active?.month_day) {
            if (saving === "stale" || saving === "saved") {
                setSaving("changed");
            }
            setActive(prev => ({
                ...prev,
                month_day: value.substring(5,10),
                date: new Date(value)
            }))
        }
    }

    function selectScripture(value) {
        setOriginal({...value});
        setActive({...value});
    }

    function save() {
        setSaving("saving");
        
        const object = {...active, date: date}
        if (active.scripture_id) {
            api.put("/api/scripture/update", object).then(res => {
                if (res) {
                    setScriptures(prev => prev.map(entry => entry.scripture_id === object.scripture_id ? object : entry));
                }
            }).catch(error => {
                console.error(error);
                return setSaving("error");
            })
        } else {

            api.post("/api/scripture/create", object).then(res => {
                if (res) {
                    setScriptures([...scriptures, object]);
                }
            }).catch((error) => {
                console.error(error);
                return setSaving("error");
            })
        }
        return setSaving("saved");
    }
    
    function formatDate(date) {
        return [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2,"0"),
            String(date.getDate() + 1).padStart(2,"0") //For some reason the day is off by one
        ].join("-")
    }

    async function cancel() {
        if (saving === "stale") {
            setOriginal({});
            return setActive({});

        }
        
        await setDate(original.date);
        await setActive({...original, date: date});
        await setSaving("stale");
    }

    return (
        <div>
            <h1>
                Scripture Page
            </h1>
            <div className="dashboard">
                <div>
                    <h2>
                        Update Panel
                    </h2>
                    <div className="container">
                        <label>Selected Date:</label>
                        <DateSelector onChange={changeDate} value={date}/>

                        <label>
                            Reference
                        </label>
                        <input
                            type="text"
                            value={active?.reference ?? ""}
                            onChange={e => setActive(prev => ({
                                ...prev,
                                reference: e.target.value
                            }))}
                        />
                        
                        <label>
                            Collection:
                        </label>
                        <select 
                            className="text-black w-full" 
                            value={active?.collection_id} 
                            onChange={e => setActive(prev => ({
                                ...prev,
                                collection_id: Number(e.target.value)
                            }))}>
                            {collections.map((entry) => (
                                <option key={entry.collection_id} value={entry.collection_id}>{entry.name}</option>
                            ))}
                        </select>

                        <label>Body</label>
                        <textarea 
                        className="scripture" 
                        value={active?.body ?? ""}
                        ref={textareaRef}
                        onChange={e => setActive(prev => ({
                            ...prev,
                            body: e.target.value
                        }))}/>

                        <Button
                            disabled={saving === "saved" || saving === "saving" || saving === "stale"}
                            className={saving === "saved"? "success" : saving === "error" ? "warning": ''}
                            onClick={save}
                            text={saving === "changed"? "Save" : saving === "create"?  "Create" : saving === "saving"? "Saving": saving === "error" ?"Error" : "Saved"}
                        />
                        <Button 
                            onClick={cancel}
                            text={saving === "stale"? "Create" : "Cancel"}
                        />

                    </div>
                </div>
                <div>
                    <h2>
                        Selection Panel
                    </h2>
                    <div className="container log">
                        {scriptures.map((entry) => (
                            <div key={entry.scripture_id} className="scripture option" onClick={() => selectScripture(entry)}>{entry.reference}</div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}


