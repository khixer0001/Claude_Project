const connections = new Map();

export async function websocketHandler(fastify, options) {
  fastify.get('/ws', { websocket: true }, (connection, req) => {
    const userId = req.query.userId;

    if (!userId) {
      connection.socket.close();
      return;
    }

    // Store connection
    connections.set(userId, connection);

    console.log(`User ${userId} connected`);

    connection.socket.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());

        // Handle different message types
        switch (data.type) {
          case 'message':
            // Broadcast to recipient
            const recipientConn = connections.get(data.recipientId);
            if (recipientConn) {
              recipientConn.socket.send(JSON.stringify({
                type: 'message',
                data: data.message
              }));
            }
            break;

          case 'typing':
            // Notify recipient that user is typing
            const typingRecipient = connections.get(data.recipientId);
            if (typingRecipient) {
              typingRecipient.socket.send(JSON.stringify({
                type: 'typing',
                userId: userId
              }));
            }
            break;

          default:
            console.log('Unknown message type:', data.type);
        }
      } catch (err) {
        console.error('WebSocket message error:', err);
      }
    });

    connection.socket.on('close', () => {
      connections.delete(userId);
      console.log(`User ${userId} disconnected`);
    });

    // Send confirmation
    connection.socket.send(JSON.stringify({
      type: 'connected',
      userId: userId
    }));
  });
}
