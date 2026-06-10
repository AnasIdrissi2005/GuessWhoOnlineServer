const WebSocket = require("ws");

const PORT = process.env.PORT || 10000;

const wss = new WebSocket.Server({ port: PORT });

const rooms = {};

function generateCode() {
    return Math.floor(
        100000 + Math.random() * 900000
    ).toString();
}

wss.on("connection", (ws) => {

    console.log("Player connected");

    ws.on("message", (message) => {

        let data;

        try {
            data = JSON.parse(message);
        } catch {
            return;
        }

        if (data.type === "create_room") {

            const code = generateCode();

            rooms[code] = {
                players: [ws]
            };

            ws.roomCode = code;

            ws.send(JSON.stringify({
                type: "room_created",
                code
            }));

            console.log("Room created:", code);
        }

        if (data.type === "join_room") {

            const room = rooms[data.code];

            if (!room) {

                ws.send(JSON.stringify({
                    type: "error",
                    message: "Room not found"
                }));

                return;
            }

            room.players.push(ws);

            ws.roomCode = data.code;

            room.players.forEach(player => {

                player.send(JSON.stringify({
                    type: "room_ready"
                }));

            });

            console.log("Player joined:", data.code);
        }
    });

    ws.on("close", () => {

        if (ws.roomCode) {

            delete rooms[ws.roomCode];

            console.log("Room deleted:", ws.roomCode);
        }
    });
});

console.log("Guess Who server running on port", PORT);
