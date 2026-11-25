import { EVENTS } from "../../websocket/events.js";

<<<<<<< HEAD
 export function buildBitHandler({websocket}) {
=======
export function buildBitHandler({websocket}) {
>>>>>>> main

    async function handler(event) {
        websocket.notifier.notify(EVENTS.TWITCH.ALERTS.BITS, event)
    }
<<<<<<< HEAD
    
=======

>>>>>>> main
    return handler;
}