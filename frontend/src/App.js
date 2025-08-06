import React, { useEffect, useState, useRef } from "react";
import io from "socket.io-client";
import Picker from "emoji-picker-react";

const socket = io.connect("http://localhost:3001");

function App() {
  const [username, setUsername] = useState("");
  const [tempName, setTempName] = useState("");
  const [currentMsg, setCurrentMsg] = useState("");
  const [messages, setMessages] = useState([]);
  const [typingStatus, setTypingStatus] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    socket.on("receive_message", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("user_typing", (name) => {
      if (name !== username) {
        setTypingStatus(`${name} is typing...`);
        setTimeout(() => setTypingStatus(""), 1000);
      }
    });

    return () => {
      socket.off("receive_message");
      socket.off("user_typing");
    };
  }, [username]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (!currentMsg.trim()) return;

    const newMsg = {
      username,
      message: currentMsg,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    socket.emit("send_message", newMsg);
    setCurrentMsg("");
    setShowEmojiPicker(false);
  };

  const handleTyping = () => {
    socket.emit("user_typing", username);
  };

  const onEmojiClick = (emojiData) => {
    setCurrentMsg((prev) => prev + emojiData.emoji);
  };

  const getInitials = (name) =>
    name
      .split(" ")
      .map((word) => word[0].toUpperCase())
      .join("");

  return (
    <div className={`${darkMode ? "dark" : ""}`}>
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-tr from-indigo-200 to-purple-200 dark:from-gray-900 dark:to-black p-4">
        <div className="w-full max-w-2xl bg-white dark:bg-gray-900 text-black dark:text-white rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[90vh]">

          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 dark:from-gray-800 dark:to-gray-700 text-white p-4 flex justify-between items-center">
            <h1 className="text-xl font-bold">💬 Chat App</h1>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="bg-white dark:bg-gray-800 dark:text-white text-black px-3 py-1 rounded shadow-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-all"
            >
              {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
          </div>

          {!username ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (tempName.trim()) setUsername(tempName.trim());
              }}
              className="flex flex-col justify-center items-center p-6 gap-4 flex-grow"
            >
              <input
                type="text"
                placeholder="Enter your name"
                className="w-2/3 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:bg-gray-700 dark:border-gray-600 dark:text-white placeholder-gray-400"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
              />
              <button
                type="submit"
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-all"
              >
                Join Chat
              </button>
            </form>
          ) : (
            <>
              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-800">
                {messages.map((msg, idx) => {
                  const isMine = msg.username === username;
                  return (
                    <div
                      key={idx}
                      className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                    >
                      {!isMine && (
                        <div className="flex-shrink-0 bg-indigo-200 text-indigo-800 w-10 h-10 rounded-full flex items-center justify-center font-bold mr-2">
                          {getInitials(msg.username)}
                        </div>
                      )}
                      <div
                        className={`p-3 max-w-xs rounded-lg shadow-md ${
                          isMine
                            ? "bg-indigo-500 text-white rounded-br-none"
                            : "bg-white dark:bg-gray-700 text-gray-800 dark:text-white rounded-bl-none"
                        }`}
                      >
                        <div className="text-sm font-semibold mb-1">
                          {isMine ? "You" : msg.username}
                          <span className="ml-2 text-xs text-gray-400">{msg.time}</span>
                        </div>
                        <div className="text-base break-words">{msg.message}</div>
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>

              {/* Typing Indicator */}
              {typingStatus && (
                <div className="px-4 text-sm text-gray-600 dark:text-gray-300 italic">
                  {typingStatus}
                </div>
              )}

              {/* Input Area */}
              <form
                onSubmit={sendMessage}
                className="flex flex-col gap-1 p-3 border-t bg-white dark:bg-gray-900"
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 dark:bg-gray-700 dark:border-gray-600 dark:text-white placeholder-gray-400"
                    placeholder="Type a message..."
                    value={currentMsg}
                    onChange={(e) => {
                      setCurrentMsg(e.target.value);
                      handleTyping();
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowEmojiPicker((prev) => !prev)}
                    className="px-3 text-xl hover:scale-110 transition"
                  >
                    😊
                  </button>
                  <button
                    type="submit"
                    className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition-all"
                  >
                    Send
                  </button>
                </div>

                {/* Emoji Picker (Fixed) */}
                {showEmojiPicker && (
                  <div className="z-10 mt-2">
                    <Picker onEmojiClick={onEmojiClick} theme={darkMode ? "dark" : "light"} />
                  </div>
                )}
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
