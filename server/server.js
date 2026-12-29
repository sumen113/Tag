import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 1233 });

let players = 0;

wss.on("connection", (ws) => {
	console.log("we in :)");
	ws.serverin = false;
	ws.waiting = false;
	ws.on("message", (text) => {
		const message = text.toString();
		if (message === "join-requested" && ws.serverin != true) {
			console.log("join was requested by client");
			if (players + 1 <= 3) {
				ws.send("join-accepted");
				console.log("join accepted by server");
				ws.serverin = true;
				players += 1;
				console.log(players);

				if (players == 2) {
					wss.clients.forEach((cl) => {
						if (cl.serverin) {
							cl.send("server-start");
						}
					});
					console.log("server started");
				}
				if (players == 3) {
					ws.send("joined-server");
					console.log("client joined existing server");
				}
			} else {
				console.log("join was requested by client");
				ws.send("join-waiting");
				ws.waiting = true;
				console.log("join waiting by server");
			}
		}
	});

	ws.on("close", () => {
		console.log("we out :(");
		if (ws.serverin) {
			players -= 1;
			console.log(players);
		}
        wss.clients.forEach((cl) => {
			if (cl.waiting) {
				cl.waiting = false;
				cl.send("joined-server");
				console.log("join accepted by server");
				cl.serverin = true;
				players += 1;
				console.log(players);
			}

            if (cl.serverin) {
				if (players == 1) {
                    console.log("whatt")
                    cl.send("join-accepted");
                }
			}
		});
	});
});
