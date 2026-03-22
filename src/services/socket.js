let socket = null;

export const connectSocket = (userId, onMessageReceived) => {
    if (socket) {
        socket.close();
    }
    socket = new WebSocket(`ws://localhost:8000/ws/${userId}`);
    
    socket.onopen = () => {
        console.log("WebSocket connected");
    };

    socket.onmessage = (event) => {
        const message = JSON.parse(event.data);
        onMessageReceived(message);
    };

    socket.onclose = () => {
        console.log("WebSocket disconnected");
    };

    socket.onerror = (error) => {
        console.error("WebSocket error", error);
    };
};

export const disconnectSocket = () => {
    if (socket) {
        socket.close();
        socket = null;
    }
};

export const sendMessage = (messageStr) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(messageStr);
    } else {
        console.error("Socket not connected");
    }
};
