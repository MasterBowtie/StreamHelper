import { useState, useEffect } from "react"
import { useApi } from "../utils/api.js";

export function StyleHouse() {
    const [wall, setWall] = useState("");
    const [roof, setRoof] = useState("");
    const [style, setStyle] = useState("");
    const [random, setRandom] = useState("");
    const [successStatus, setSuccess] = useState("");
    
    const [woods, setWoods] = useState([]);
    const [styles, setStyles] = useState([]);
    const [done, setDone] = useState(0);
    const [total, setTotal] = useState(0);
    const api = useApi();


    useEffect(()=> {
        api.get('/api/house/styles').then(res => {
            setWoods(res.woods);
            setStyles(res.styles);
        })
        api.get('/api/house/stats').then(res => {
            console.log("STATS:", res)
            setDone(res.done);
            setTotal(res.total);
        })
    }, [])

    useEffect(()=> {
        setSuccess("")
        if (random === "success") {
            setRandom("idle")
        } else if (random === "idle") {
            setRandom("");
        }
    }, [wall, roof, style])

    function submitRequest(event) {
        event.preventDefault()
        
        let formData = new FormData(event.target, event.nativeEvent.submitter);
        let data = {}
        formData.forEach((value, key) => {
            if (value) {
                data[key] = value;
            } else {
                data[key] = undefined;
            }
        })
        if (formData.get("random")) {
            api.post("/api/house/random", data).then(res => {
                setWall(res.wall? res.wall: "")
                setRoof(res.roof? res.roof: "")
                setStyle(res.style? res.style: "")
                setRandom("success")
            })

        } else if (formData.get("submit")) {
            let btn = document.getElementById("submit_btn");
            api.post("/api/house/set", data).then(res => {
                console.log(res);
                if (res.done !== undefined && res.total !== undefined) {
                    setDone(res.done);
                    setTotal(res.total);
                    setSuccess("success")
                } else {
                    setSuccess("warning")
                }
            })
        } else {
            console.error("You Broke IT!")
        }
    }

    return (
        <div className="container widget">
            <h1 style={{margin: "0"}}>House Style Tool</h1>
            <form onSubmit={submitRequest}>
            <div style={{display: "flex", flexDirection: "column"}}>
            <label>Wall:</label>
                <select name="wall" value={wall} onChange={event => setWall(event.target.value)}>
                    <option key="null" value="">pick one</option>
                    {woods.map((wood) => {
                        return (
                            <option key={wood.wall} value={wood.wall}>{wood.wall}</option>
                        )
                    })}
                </select>
            <label>Roof: </label>
                <select name="roof" value={roof} onChange={event => setRoof(event.target.value)}>
                    <option key="null" value="">pick one</option>
                    {woods.map((wood) => {
                        return (
                            <option key={wood.wall} value={wood.wall}>{wood.wall}</option>
                        )
                    })}
                </select>
            <label>Style: </label>
                <select name="style" value={style} onChange={event => setStyle(event.target.value)}>
                    <option key="null" value="">pick one</option>
                    {styles.map((style) => {
                        return (
                            <option key={style.style} value={style.style}>{style.style}</option>
                        )
                    })}
                </select>
            </div>
            <div className="house-stats">
                <p>
                    {done} Done / {total} Total
                </p>
            </div>
            <div className="flex mt-3">
                <button className={`widget ${random === "success" ? "success" : random === "idle" ? "success" : ""}`} name="random" type="submit" value="random">
                    {random === "success" ? "Random" : random === "idle" ? "Random" : "Get Random"}
                </button>
                <button className={`widget ${successStatus}`} name="submit" type="submit" value="submit" disabled={successStatus === "warning"}>
                        {successStatus === "success" ? "Success!" : successStatus === "error" ? "Error" : "Submit" }
                </button>
                <button className="widget" onClick={(event) => {
                    event.preventDefault();
                    setRoof("")
                    setWall("")
                    setStyle("")
                }}>Reset</button>
            </div>
            </form>
        </div>
    )
}