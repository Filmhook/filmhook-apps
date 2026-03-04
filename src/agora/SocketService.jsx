import ChatSocketService from './../utils/ChatSocketService';

class SocketService {
    connect(sessionToken, userId) {
        ChatSocketService.connect(sessionToken, userId);
    }

    setCallback(fn) {
        ChatSocketService.setCallCallback(fn);
    }

    clearCallback() {
        ChatSocketService.clearCallCallback();
    }

    sendMessage(destination, body) {
        ChatSocketService.sendMessage(destination, body);
    }

    disconnect() {
        console.log("SocketService.disconnect() — keeping shared connection alive");
    }
}

export default new SocketService();