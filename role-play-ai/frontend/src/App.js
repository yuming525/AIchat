import React, { useState } from "react";
import axios from "axios";
import ChatWindow from "./components/ChatWindow";
import LoginPage from "./components/LoginPage";
import "./App.css";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [query, setQuery] = useState("");
  const [characters, setCharacters] = useState([]);
  const [selectedCharacter, setSelectedCharacter] = useState(null);

  // 搜索角色
  const handleSearch = async () => {
    const response = await axios.get(
      `http://localhost:5001/api/search?name=${query}`
    );
    setCharacters(response.data);
  };

  // 开始聊天
  const startChat = (character) => {
    setSelectedCharacter(character);
  };

  // 切换到登录状态
  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  return (
    <div>
      {/* 如果未登录，显示登录页面 */}
      {!isLoggedIn ? (
        <LoginPage onLogin={handleLogin} />
      ) : (
        <>
          {/* 搜索框和按钮容器 */}
          <div className="search-container">
            <div className="search-box">
              <span className="search-icon">💭</span>
              <input
                className="search-input"
                type="text"
                placeholder="请输入角色名称..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button className="search-button" onClick={handleSearch}>
                搜索
              </button>
            </div>
          </div>

          <div className="character-list">
            {characters.map((char) => (
              <li key={char.id} onClick={() => startChat(char)}>
                {char.name}
              </li>
            ))}
          </div>
          {selectedCharacter && (
            <ChatWindow
              key={selectedCharacter.id}
              character={selectedCharacter}
            />
          )}
        </>
      )}
    </div>
  );
}

export default App;
