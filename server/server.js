import { createServer } from "node:http";
import { WebSocketServer } from "ws";

const server = createServer((rq, rs) => {
	rs.writeHead(200, { "content-type": "text/html" });
	rs.end("runnin");
});

const wss = new WebSocketServer({ server });

let radius;

let players = 0;
let ltt;

wss.on("connection", (ws) => {
	console.log("we in :)");
	ws.serverin = false;
	ws.waiting = false;
	ws.x = false;
	ws.y = false;
	ws.frame = 1;
	ws.isit = false;
	ws.on("message", (text) => {
		const message = text.toString();

		if (!isNaN(message)) {
			radius = message;
		}

		try {
			const percino = JSON.parse(message);

			if (Array.isArray(percino)) {
				ws.x = percino.shift();
				ws.y = percino.shift();
				ws.frame = percino.shift();
				const pln = percino.shift();

				if (Date.now() - ltt >= 1000 && ws.isit) {
					wss.clients.forEach((cl) => {
						if (
							cl.number != ws.number &&
							Math.abs(cl.x - ws.x) <= radius - 1 &&
							Math.abs(cl.y - ws.y) <= radius - 1
						) {
							ws.isit = false;
							cl.isit = true;
							ltt = Date.now();
						}
					});
				}

				if (Date.now() - ltt >= 1000 && ws.isit != true) {
					wss.clients.forEach((cl) => {
						if (
							cl.isit &&
							Math.abs(cl.x - ws.x) <= radius - 1 &&
							Math.abs(cl.y - ws.y) <= radius - 1
						) {
							cl.isit = false;
							ws.isit = true;
							ltt = Date.now();
						}
					});
				}

				wss.clients.forEach((cll) => {
					const listy = [cll.x, cll.y, cll.frame, cll.isit];
					wss.clients.forEach((cl) => {
						if (cl.serverin) {
							if (cl.number != cll.number) {
								listy.push(cl.x);
								listy.push(cl.y);
								listy.push(cl.frame);
								listy.push(cl.isit);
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
				ws.waiting = false;
				ws.x = false;
				ws.y = false;
				ws.frame = 1;
				ws.isit = false;
				console.log("join accepted by server");
				ws.serverin = true;
				players += 1;
				ws.number = players;
				ws.send(ws.number);
				if (ws.number == 1) {
					ws.x = radius;
					ws.y = radius;
					ws.isit = false;
				}
				if (ws.number == 2) {
					ws.x = radius * 3;
					ws.y = radius * 3;
					ws.isit = true;
				}
				console.log(players);

				if (players == 2) {
					wss.clients.forEach((cl) => {
						if (cl.serverin) {
							cl.send("server-start");
							ltt = Date.now();
							if (cl.x == radius) {
								cl.send(
									JSON.stringify([
										radius,
										radius,
										1,
										false,
										radius * 3,
										radius * 3,
										1,
										true,
									]),
								);
							} else {
								cl.send(
									JSON.stringify([
										radius * 3,
										radius * 3,
										1,
										true,
										radius,
										radius,
										1,
										false,
									]),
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
						const listy = [cll.x, cll.y, cll.frame, false];
						wss.clients.forEach((cl) => {
							if (cl.serverin) {
								if (cl.number != cll.number) {
									listy.push(cl.x);
									listy.push(cl.y);
									listy.push(cl.frame);
									listy.push(cl.isit);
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
			if (ws.isit) {
				if (ws.number == 1) {
					wss.clients.forEach((cl) => {
						if (cl.number == 2) {
							cl.isit = true;
						}
					});
				} else {
					wss.clients.forEach((cl) => {
						if (cl.number == 1) {
							cl.isit = true;
						}
					});
				}
			}
			players -= 1;
			console.log(players);
			ws.serverin = false;
			const listy = [];
			wss.clients.forEach((cll) => {
				if (cll.serverin) {
					listy.push(cll.x);
					listy.push(cll.y);
					listy.push(cll.frame);
					listy.push(cll.isit);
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
					const listy = [cll.x, cll.y, cll.frame, false];
					wss.clients.forEach((clll) => {
						if (clll.serverin) {
							if (clll.x != cll.x) {
								listy.push(clll.x);
								listy.push(clll.y);
								listy.push(clll.frame);
								listy.push(clll.isit);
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

const port = process.env.PORT || 1233;

server.listen(port, "0.0.0.0", () => {
	console.log("ported");
});
