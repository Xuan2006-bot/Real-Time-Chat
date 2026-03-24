import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5001", {
  transports: ["websocket"],
});

function App() {
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

  useEffect(() => {
    socket.on("receive_message", (data) => {
      setChat((prev) => [...prev, data]);
    });

    socket.on("user_joined", (data) => {
      setChat((prev) => [...prev, { system: true, message: data }]);
    });

    return () => {
      socket.off("receive_message");
      socket.off("user_joined");
    };
  }, []);

  const joinRoom = () => {
    if (username.trim() !== "") {
      socket.emit("join", username);
      setJoined(true);
    }
  };

  const sendMessage = () => {
    if (message.trim() !== "") {
      const messageData = {
        user: username,
        message: message,
      };

      socket.emit("send_message", messageData);
      setMessage("");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Realtime Chat</h2>

      {!joined ? (
        <>
          <input
            placeholder="Nhập username..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button onClick={joinRoom}>Vào phòng</button>
        </>
      ) : (
        <>
          <div style={{ marginTop: 20 }}>
            {chat.map((msg, index) => (
              <p key={index}>
                {msg.system ? (
                  <i>{msg.message}</i>
                ) : (
                  <>
                    <strong>{msg.user}:</strong> {msg.message}
                  </>
                )}
              </p>
            ))}
          </div>

          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Nhập tin nhắn..."
          />
          <button onClick={sendMessage}>Gửi</button>
        </>
      )}
    </div>
  );
}

export default App;