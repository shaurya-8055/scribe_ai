import "dotenv/config";
import { createServer } from "http";
import { SocketServer } from "./socket";

const PORT = process.env.SOCKET_PORT || 3001;

/**
 * Standalone Socket.io server for handling real-time audio transcription
 * Runs independently from Next.js to support WebSocket connections
 */
const httpServer = createServer();
new SocketServer(httpServer);

httpServer.listen(PORT, () => {
  console.log(`🚀 Socket.io server running on port ${PORT}`);
  console.log(`📡 Listening for connections...`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing Socket.io server");
  httpServer.close(() => {
    console.log("Socket.io server closed");
    process.exit(0);
  });
});
