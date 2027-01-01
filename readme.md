Tag, browser based game inspired by tag using websocket

Made for Hack Club

How to play?

This game is relatively simple, once in the server( after two players click play ), you can use wasd to move around, with 1 player being "it"

How does it work(interface)?

This project first will put you on a lobby type screen with, a settings button( for now only serves the purpose of turning light mode on or off ) and a play button, this play button will join you into the server, at the waiting screen, with a message saying "1 more player", once another player joins too with the play button, the server starts. The server starting means both players are in a screen with atleast 2 robots( the players ), and as discussed earlier, you can move with w, a, s, and d. Currently there is no end to this game.

How does it work(code wise)?

This game uses websocket as its main, I guess, "thing", every message is sent by either the client or server, and the target is the other one. These messages can include, "server-start", starting the server sent by the server to all of the clients to get their screens ready and draw everything on the canvas, arrays including numbers from the client to server, in cases where the client moves, and needs the information sent to all the clients thorough the server brodcasting it( there is no interpolation so any moves by the client gets sent to the server before reaching itself, so expect a lot of ping issues and bugs). This game also utilises html canvas as its way to display the game components, including well only the players in this case.

This game is prone to posibly tens of bugs that may have been missed in this process or just unable to see at all( eg, ping issues from hosting on a website, where as home hosting has 0 ping). Also please note this is my first ever time using web sockets and html canvas so I spent a lot of time during this project looking at stack overflow, mdn and other sites to help me learn.