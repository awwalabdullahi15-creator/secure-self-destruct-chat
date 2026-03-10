import { useEffect, useState } from "react";

function App() {
  const [mode, setMode] = useState("login");
  const [authStep, setAuthStep] = useState("credentials");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState("");
  const [loggedInUser, setLoggedInUser] = useState("");

  const [input, setInput] = useState("");
  const [timer, setTimer] = useState(10);
  const [messages, setMessages] = useState([]);
  const [statusMessage, setStatusMessage] = useState("");

  const fetchMessages = async () => {
    try {
      const response = await fetch("http://localhost:5001/messages");
      const data = await response.json();
      setMessages(data);
    } catch (error) {
      console.error("Could not fetch messages:", error);
    }
  };

  const registerUser = async () => {
    try {
      const response = await fetch("http://localhost:5001/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        setStatusMessage("Registration successful. Please log in.");
        setMode("login");
        setPassword("");
      } else {
        setStatusMessage(data.error || "Registration failed.");
      }
    } catch (error) {
      setStatusMessage("Could not connect to backend.");
    }
  };

  const loginUser = async () => {
    try {
      const response = await fetch("http://localhost:5001/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success && data.requiresOtp) {
        setAuthStep("otp");
        setDemoOtp(data.demoOtp);
        setStatusMessage("OTP generated. Enter the code to continue.");
        setPassword("");
      } else {
        setStatusMessage(data.error || "Login failed.");
      }
    } catch (error) {
      setStatusMessage("Could not connect to backend.");
    }
  };

  const verifyOtp = async () => {
    try {
      const response = await fetch("http://localhost:5001/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, otp }),
      });

      const data = await response.json();

      if (data.success) {
        setLoggedInUser(data.username);
        setStatusMessage("");
        setOtp("");
        setDemoOtp("");
        fetchMessages();
      } else {
        setStatusMessage(data.error || "OTP verification failed.");
      }
    } catch (error) {
      setStatusMessage("Could not connect to backend.");
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    try {
      const response = await fetch("http://localhost:5001/message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: input,
          timer: Number(timer),
          sender: loggedInUser,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setInput("");
        fetchMessages();
      }
    } catch (error) {
      console.error("Could not send message:", error);
    }
  };

  const markAsRead = async (id) => {
    try {
      const response = await fetch(`http://localhost:5001/messages/${id}/read`, {
        method: "POST",
      });

      const data = await response.json();

      if (data.success) {
        fetchMessages();
      }
    } catch (error) {
      console.error("Could not mark message as read:", error);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  useEffect(() => {
    if (!loggedInUser) return;

    fetchMessages();

    const interval = setInterval(() => {
      fetchMessages();
    }, 1000);

    return () => clearInterval(interval);
  }, [loggedInUser]);

  const resetAuthView = () => {
    setMode("login");
    setAuthStep("credentials");
    setPassword("");
    setOtp("");
    setDemoOtp("");
    setStatusMessage("");
  };

  if (!loggedInUser) {
    return (
      <div style={{ padding: "40px", maxWidth: "400px", margin: "0 auto" }}>
        <h1>Secure Self-Destruct Chat App</h1>

        {mode === "register" ? (
          <>
            <h2>Register</h2>

            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px" }}
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px" }}
            />

            <button
              onClick={registerUser}
              style={{ padding: "10px 16px", marginRight: "10px" }}
            >
              Register
            </button>

            <button
              onClick={() => {
                setMode("login");
                setStatusMessage("");
              }}
              style={{ padding: "10px 16px" }}
            >
              Switch to Login
            </button>
          </>
        ) : authStep === "credentials" ? (
          <>
            <h2>Login</h2>

            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px" }}
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px" }}
            />

            <button
              onClick={loginUser}
              style={{ padding: "10px 16px", marginRight: "10px" }}
            >
              Login
            </button>

            <button
              onClick={() => {
                setMode("register");
                setStatusMessage("");
              }}
              style={{ padding: "10px 16px" }}
            >
              Switch to Register
            </button>
          </>
        ) : (
          <>
            <h2>Enter OTP</h2>

            <p style={{ marginBottom: "10px" }}>
              Demo OTP: <strong>{demoOtp}</strong>
            </p>

            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              style={{ display: "block", width: "100%", padding: "10px", marginBottom: "10px" }}
            />

            <button
              onClick={verifyOtp}
              style={{ padding: "10px 16px", marginRight: "10px" }}
            >
              Verify OTP
            </button>

            <button
              onClick={resetAuthView}
              style={{ padding: "10px 16px" }}
            >
              Back to Login
            </button>
          </>
        )}

        {statusMessage && <p style={{ marginTop: "15px" }}>{statusMessage}</p>}
      </div>
    );
  }

  return (
    <div style={{ padding: "40px", maxWidth: "700px", margin: "0 auto" }}>
      <h1>Secure Self-Destruct Chat App</h1>
      <p>Logged in as: <strong>{loggedInUser}</strong></p>
      <p>Unread messages stay visible until opened. Once read, the timer begins.</p>

      <div style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Type a message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              sendMessage();
            }
          }}
          style={{ padding: "10px", width: "50%", marginRight: "10px" }}
        />

        <select
          value={timer}
          onChange={(e) => setTimer(e.target.value)}
          style={{ padding: "10px", marginRight: "10px" }}
        >
          <option value={5}>5 seconds</option>
          <option value={10}>10 seconds</option>
          <option value={30}>30 seconds</option>
        </select>

        <button onClick={sendMessage} style={{ padding: "10px 16px" }}>
          Send
        </button>
      </div>

      <div
        style={{
          border: "1px solid #ccc",
          borderRadius: "8px",
          padding: "20px",
          minHeight: "300px",
        }}
      >
        {messages.length === 0 ? (
          <p>No messages yet.</p>
        ) : (
          messages.map((msg) => {
            const secondsLeft = msg.expiresAt
              ? Math.max(0, Math.ceil((msg.expiresAt - Date.now()) / 1000))
              : null;

            return (
              <div
                key={msg.id}
                style={{
                  background: "#f1f1f1",
                  padding: "12px",
                  borderRadius: "8px",
                  marginBottom: "12px",
                }}
              >
                <div style={{ fontWeight: "bold" }}>{msg.sender}</div>
                <div style={{ margin: "6px 0" }}>{msg.text}</div>
                <small style={{ display: "block", marginBottom: "8px" }}>
                  Sent at: {formatTime(msg.createdAt)}
                </small>

                {!msg.isRead ? (
                  <button onClick={() => markAsRead(msg.id)}>
                    Open / Mark as Read
                  </button>
                ) : (
                  <small>
                    Read at: {formatTime(msg.readAt)} | Disappears in {secondsLeft}s
                  </small>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default App;