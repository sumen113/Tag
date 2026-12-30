import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 1233 });

let players = 0;

wss.on("connection", (ws) => {
	console.log("we in :)");
	ws.serverin = false;
	ws.waiting = false;
	ws.x = false;
	ws.y = false;
	ws.on("message", (text) => {
		const message = text.toString();
		if (message === "join-requested" && ws.serverin != true) {
			console.log("join was requested by client");
			if (players + 1 <= 3) {
				ws.send("join-accepted");
				console.log("join accepted by server");
				ws.serverin = true;
				players += 1;
				ws.number = players;
				if (ws.number == 1) {
					ws.x = 30;
					ws.y = 30;
				}
				if (ws.number == 2) {
					ws.x = 120;
					ws.y = 120;
				}
				console.log(players);

				if (players == 2) {
					wss.clients.forEach((cl) => {
						if (cl.serverin) {
							cl.send("server-start");
							cl.send(JSON.stringify([30, 30, 90, 90]));
						}
					});
					console.log("server started");
				}
				if (players == 3) {
					ws.send("joined-server");
					console.log("client joined existing server");
					ws.x = Math.floor(Math.random() * 120 + 15);
					ws.y = Math.floor(Math.random() * 120 + 15);
					const listy = [ws.x, ws.y];
					wss.clients.forEach((cl) => {
						if (cl.serverin) {
							listy.push(cl.x);
							listy.push(cl.y);
						}
					});
					ws.send(JSON.stringify(listy));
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
				players += 1;
				console.log(players);
				cl.serverin = true;
				cl.x = Math.floor(Math.random() * 120 + 15);
				cl.y = Math.floor(Math.random() * 120 + 15);
				const listy = [ws.x, ws.y];
				wss.clients.forEach((cll) => {
					if (cll.serverin) {
						listy.push(cll.x);
						listy.push(cll.y);
					}
				});
				ws.send(JSON.stringify(listy));
			}

			if (cl.serverin) {
				if (players == 1) {
					cl.send("join-accepted");
				}
			}
		});
	});
});
