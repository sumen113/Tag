import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 1233 });

let radius;

let players = 0;

wss.on("connection", (ws) => {
	console.log("we in :)");
	ws.serverin = false;
	ws.waiting = false;
	ws.x = false;
	ws.y = false;
	ws.frame = 1;
	ws.on("message", (text) => {
		const message = text.toString();

		if (!isNaN(message)) {
			radius = message;
		}

		try {
			const percino = JSON.parse(message);

			if (Array.isArray(percino)) {
				const plx = percino.shift();
				const ply = percino.shift();
				const pln = percino.shift();

				wss.clients.forEach((cl) => {
					if (cl.number == pln) {
						cl.x = plx;
						cl.y = ply;
					}
				});

				wss.clients.forEach((cll) => {
					const listy = [cll.x, cll.y, cll.frame];
					wss.clients.forEach((cl) => {
						if (cl.serverin) {
							if (cl.number != cll.number) {
								listy.push(cl.x);
								listy.push(cl.y);
								listy.push(cl.frame);
							}
						}
					});
					cll.send(JSON.stringify(listy));
				});
			}
		} catch (e) {}

		if (message == "join-requested" && ws.serverin != true) {
			console.log("join was requested by client");
			if (players + 1 <= 3) {
				ws.send("join-accepted");
				console.log("join accepted by server");
				ws.serverin = true;
				players += 1;
				ws.number = players;
				ws.send(ws.number);
				if (ws.number == 1) {
					ws.x = radius;
					ws.y = radius;
				}
				if (ws.number == 2) {
					ws.x = radius * 3;
					ws.y = radius * 3;
				}
				console.log(players);

				if (players == 2) {
					wss.clients.forEach((cl) => {
						if (cl.serverin) {
							cl.send("server-start");
							if (cl.x == radius) {
								cl.send(
									JSON.stringify([radius, radius, 1, radius * 3, radius * 3, 1]),
								);
							} else {
								cl.send(
									JSON.stringify([radius * 3, radius * 3, 1, radius, radius, 1]),
								);
							}
						}
					});
					console.log("server started");
				}
				if (players == 3) {
					ws.send("joined-server");
					console.log("client joined existing server");
					ws.x = Math.floor(Math.random() * (radius * 3.5) + radius / 2);
					ws.y = Math.floor(Math.random() * (radius * 3.5) + radius / 2);

					wss.clients.forEach((cll) => {
						const listy = [cll.x, cll.y, cll.frame];
						wss.clients.forEach((cl) => {
							if (cl.serverin) {
								if (cl.x != cll.x) {
									listy.push(cl.x);
									listy.push(cl.y);
									listy.push(cl.frame);
								}
							}
						});
						cll.send(JSON.stringify(listy));
					});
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
			ws.serverin = false;
			const listy = [];
			wss.clients.forEach((cll) => {
				if (cll.serverin) {
					listy.push(cll.x);
					listy.push(cll.y);
					listy.push(cll.frame);
				}
			});
			wss.clients.forEach((cll) => {
				if (cll.serverin) {
					cll.send(JSON.stringify(listy));
				}
			});
		}
		wss.clients.forEach((cl) => {
			if (cl.waiting) {
				cl.waiting = false;
				cl.send("joined-server");
				console.log("join accepted by server");
				players += 1;
				cl.number = players;
				console.log(players);
				cl.send(cl.number);
				cl.serverin = true;
				cl.x = Math.floor(Math.random() * (radius * 3.5) + radius / 2);
				cl.y = Math.floor(Math.random() * (radius * 3.5) + radius / 2);
				wss.clients.forEach((cll) => {
					const listy = [cll.x, cll.y, cll.frame];
					wss.clients.forEach((clll) => {
						if (clll.serverin) {
							if (clll.x != cll.x) {
								listy.push(clll.x);
								listy.push(clll.y);
								listy.push(clll.frame);
							}
						}
					});
					cll.send(JSON.stringify(listy));
				});
			}

			if (cl.serverin) {
				if (players == 1) {
					cl.send("join-accepted");
				}
			}
		});
	});
});
