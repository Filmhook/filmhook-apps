import { Client } from '@stomp/stompjs';

let stompClient = null;

const SocketService = {
  connect: (sessionToken, userId, onMessage) => {

    if (!sessionToken || !userId) {
      console.log("❌ Missing token or userId");
      return;
    }

    if (stompClient?.active) {
      console.log("✅ WebSocket already active");
      return;
    }
    const socketUrl =
      `wss://www.filmhookapps.com/ws?sessionToken=${sessionToken}`;
    stompClient = new Client({
      brokerURL: socketUrl,
      reconnectDelay: 5000,
      debug: str => console.log("STOMP:", str),

      onConnect: () => {
        console.log("✅ WebSocket Connected");

        stompClient.subscribe(
          `/user/${userId}/queue/call`,
          message => {
            const body = JSON.parse(message.body);
            console.log("📩 WS MESSAGE:", body);
            onMessage(body);
          }
        );
      },

      onStompError: frame => {
        console.log("❌ STOMP ERROR:", frame);
      },

      onWebSocketClose: event => {
        console.log("🔌 WebSocket closed", event.reason);
      },
    });

    stompClient.activate();
  },

  disconnect: () => {
    if (stompClient) {
      stompClient.deactivate();
      stompClient = null;
      console.log("🔌 WebSocket Disconnected");
    }
  },
};

export default SocketService;
