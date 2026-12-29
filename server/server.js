import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 1233 });

let players = 0

wss.on("connection", (ws) => {
	console.log("we in :)");

	ws.on("message", (text) => {
        console.log(text)
        const message = text.toString()
		console.log(message);
        if (message === "join-requested") {
            console.log("join was requested by client")
            if ((players + 1) <= 3) {
                ws.send("join-accepted")
                console.log("join accepted by server")
                players += 1
                console.log(players)

                if (players >= 2) {
                    console.log(wss.clients)
                    wss.clients.forEach(cl => {
                        cl.send("server-start")
                        console.log(cl.OPEN)
                    })
                }
            } else {
                ws.send("join-declined")
                console.log("join declined by server")
            }
        }
	});
});
