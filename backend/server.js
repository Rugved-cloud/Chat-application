const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

// Allow frontend connection from localhost:3000
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

app.use(cors());

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  // Receive and broadcast messages
  socket.on("send_message", (data) => {
    if (data.message && data.username) {
      io.emit("receive_message", data);
      console.log(`[${data.time}] ${data.username}: ${data.message}`);
    }
  });

  // Typing indicator
  socket.on("user_typing", (name) => {
    socket.broadcast.emit("user_typing", name);
  });

  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
  });
});

// Start server
server.listen(3001, () => {
  console.log("🚀 Backend running at http://localhost:3001");
});
