import { useEffect, useState } from 'react';
import { useWebSocket } from '../contexts/WebSocketContext';
import "../css/widget.css";


// FIXME
function Vote() {
    const {websocket, connected} = useWebSocket();
    const [votes, setVotes] = useState({});
    const [options, setOptions] = useState([]);
    const [currentTime, setTime] = useState();
    const [endTime, setEnd] = useState();
    const [pollActive, setPollActive] = useState(false);

    // TODO: Switch setInterval to setTimeout
    useEffect(()=> {
        setTimeout(()=> {
            setTime(Date.now())
        }, 1000);
    },[])

    useEffect(() => {
        if(!connected || !pollActive)  {
            return;
        }

        const callback = (data) => {
            const {message, chatter_user_id} = data.payload;
            const {text} = message;

            if (!text.startsWith("!vote")) return;

            const vote = text.split(" ")[1];
            const index = parseInt(vote);
            if (Number.isInteger(index) && index > 0 && index <= options.length) {
                setVotes(current => ({
                    ...current, [chatter_user_id]: index
                }));
            }
        };

        websocket.on("twitch.chat.message", callback);
        return () => {
            websocket.off("twitch.chat.message", callback);
        }
    }, [pollActive])


    useEffect(() => {
        if (endTime) {
            let reset = document.getElementById("reset_button");
            let announce = document.getElementById("announce");

            if (endTime < currentTime && !(endTime + 10000 < currentTime)) {
                announce.removeAttribute("hidden");

            } else if (endTime + 10000 < currentTime) {
                announce.hidden = true;
                reset.removeAttribute("hidden");
                setEnd(undefined);
                setPollActive(false);

                let counts = []
                let total = 0;
                let maxVote = 0;
                let maxIndex = [0];
                for (let o of options) {
                    counts.push(0);
                }
                for (let v of Object.keys(votes)) {
                    counts[votes[v]]++;
                    total++;
                }
                for (let i = 0; i < counts.length; i++) {
                    if (counts[i] > maxVote) {
                        maxVote = counts[i];
                        maxIndex = [i];
                    } else if (counts[i] == maxVote) {
                        maxIndex.push(i);
                    }
                }            

                for (let o in options) {
                    let bar = document.getElementById(`p_${o}`)
    
                    let width = `${Math.max(Math.round(counts[o]/total * 100), 10)}%`;
                    bar.style.width = width;
                    
                    if (maxIndex.indexOf(parseInt(o)) >= 0 && maxIndex.length === 1) {
                        bar.style.backgroundColor = "rgb(0, 133, 0)";
                    } else if (maxIndex.indexOf(parseInt(o)) >= 0 && maxIndex.length > 1) {
                        bar.style.backgroundColor = "rgb(254, 241, 0)";
                    } else {
                        bar.style.backgroundColor = "rgb(254, 0, 0)";
                    }
                    
                }
            }
        }

    }, [currentTime])

    function startPoll(event) {
        setVotes({});
        setEnd(Date.now() + (60000 * 2));
        let headers = Array.from(document.getElementsByClassName("vote_title"));
        let deletes = Array.from(document.getElementsByClassName("del_button"));
        let add_div = document.getElementById("add_div");
        let vote_title = document.getElementById("vote_title");
        vote_title.disabled = true;
        
        let start = event.target;

        headers.forEach(element => {
          element.disabled = true;  
        });

        deletes.forEach(element => {
            element.hidden = true;
        })

        add_div.style.height = "0px";
        start.hidden = true;
        setPollActive(true);
    }
    
    function reset(event) {
        setVotes({});
        setEnd(undefined);
        setOptions([]);
        let headers = Array.from(document.getElementsByClassName("vote_title"));
        let deletes = Array.from(document.getElementsByClassName("del_button"));
        let add_div = document.getElementById("add_div");
        let add_input = document.getElementById("add_input")
        let vote_title = document.getElementById("vote_title")
        let reset = event.target;
        let start = document.getElementById("start_button");

        add_div.style.height = "";
        add_input.value = "";
        vote_title.value = "";
        vote_title.removeAttribute("disabled");

        headers.forEach(element => {
          element.removeAttribute("disabled");  
        });

        deletes.forEach(element => {
            element.removeAttribute("hidden");
        })
        reset.hidden = true;
        start.removeAttribute("hidden");
    }

    function resize(event) {
        let input = event.target;
        let height = parseInt(input.style.height.replace("px", ""));
        
        if (input.scrollHeight - 14 > height || isNaN(height)) {
            input.style.height = `${input.scrollHeight}px`;
        }
    }

    return (
        <div className="widget vote" >
            <h1 style={{margin: "0"}}>Timer: {
            endTime && endTime > currentTime? Math.floor((endTime - currentTime)/60000): "0"}:
            {endTime && endTime > currentTime? (Math.floor((endTime - currentTime)/1000)%60 < 10? `0${Math.floor((endTime - currentTime)/1000)%60}`: Math.floor((endTime - currentTime)/1000)%60): "00"
            }</h1>
            <h2 id="announce" hidden disabled style={{margin: "0"}}>Getting Results{".".repeat(Math.floor(currentTime / 1000)%4)}</h2>
            <textarea id='vote_title' placeholder='Question Here' onInput={resize} />
            <div className='vote_options_container'>
              {options.map((option, index)=> {
                return (
                <div className='vote option' key={`o_${index}`}>
                    <label className='vote'>!{index + 1}: </label><input className='vote_option' value={`${option}`} disabled/>
                      <button className='del-button' onClick={(event) => {
                          let newOptions = options.slice(0, index).concat(options.slice(index + 1))
                          setOptions(newOptions);
                        }} style={{zIndex: "2"}}>X</button>
                        <div id={`p_${index}`} className='percent_bar'></div>
                </div>)
              })}
              <div id='add-div'>
                <input id="add_input" className='vote_option'/>
                <button className='add-option' onClick={(event)=> {
                  let input = document.getElementById("add_input");
                  let newOptions = [...options, input.value];
                  setOptions(newOptions);
                  input.value = "";
                }}>+</button> 
              </div>
            </div>
            <div className='flex'>
                <button className='widget' id='start_button' onClick={startPoll}>Start Poll</button>
                <button className='widget' id='reset_button' onClick={reset} hidden>Reset</button>
            </div>
        </div>
    )
}

export { Vote }