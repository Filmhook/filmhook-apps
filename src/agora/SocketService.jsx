class SocketService {
  constructor() {
    this.socket = null;
    this.url = null;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 10;
    this.listeners = [];
    this.isManuallyClosed = false;
  }

  connect(url) {
    if (this.socket) {
      return;
    }

    this.url = url;
    this.isManuallyClosed = false;

    console.log("🔌 Connecting WebSocket...");

    this.socket = new WebSocket(url);

    this.socket.onopen = () => {
      console.log("✅ WebSocket connected");
      this.reconnectAttempts = 0;
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.listeners.forEach(cb => cb(data));
      } catch (err) {
        console.log("WS parse error:", err);
      }
    };

    this.socket.onerror = (error) => {
      console.log("❌ WebSocket error:", error.message);
    };

    this.socket.onclose = () => {
      console.log("⚠️ WebSocket closed");
      this.socket = null;

      if (!this.isManuallyClosed) {
        this.scheduleReconnect();
      }
    };
  }

  scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log("🚫 Max reconnect attempts reached");
      return;
    }

    const delay = Math.min(1000 * 2 ** this.reconnectAttempts, 15000);

    console.log(`🔁 Reconnecting in ${delay / 1000}s`);

    this.reconnectTimer = setTimeout(() => {
      this.reconnectAttempts += 1;
      this.connect(this.url);
    }, delay);
  }

  send(data) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(data));
    }
  }

  addListener(callback) {
    this.listeners.push(callback);
  }

  removeListener(callback) {
    this.listeners = this.listeners.filter(cb => cb !== callback);
  }

  disconnect() {
    this.isManuallyClosed = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

export default new SocketService();
