import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../App.css';

function ChatWindow({ character }) {
  const [messages, setMessages] = useState([]);
  const [isListening, setIsListening] = useState(false); // 新增状态变量
  const [recognition, setRecognition] = useState(null); // 存储语音识别实例

  // 当角色变化时，重置消息列表
  useEffect(() => {
    setMessages([]); // 清空消息列表
  }, [character]);

  // 处理语音输入
  const handleVoiceInput = async (text) => {
    try {
      const response = await axios.post('http://localhost:5001/api/chat', {
        characterName: character.name,
        message: text,
      });
      setMessages([
        ...messages,
        { sender: 'user', text },
        { sender: character.name, text: response.data.reply },
      ]);
      speak(response.data.reply); // 使用 TTS 播放回复
    } catch (error) {
      console.error('Error:', error);
    }
  };

  // 开始或停止语音识别
  const toggleSpeechRecognition = () => {
    if (isListening) {
      recognition.stop(); // 停止语音识别
      setIsListening(false); // 更新状态
    } else {
      const newRecognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
      newRecognition.lang = 'zh-CN';
      newRecognition.onresult = (event) => {
        const text = event.results[0][0].transcript;
        handleVoiceInput(text);
      };
      newRecognition.onend = () => {
        setIsListening(false); // 当语音识别结束时更新状态
      };
      setRecognition(newRecognition); // 存储实例
      newRecognition.start(); // 开始语音识别
      setIsListening(true); // 更新状态
    }
  };

  // 文本转语音
  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div>
      {/* 对话框容器 */}
      <div className="chat-container">
        <h2>{character.name}</h2> {/* 角色名称 */}
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`message ${msg.sender === 'user' ? 'user-message' : 'ai-message'}`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      {/* 动态切换的语音聊天按钮 */}
      <button className="start-voice-button" onClick={toggleSpeechRecognition}>
        {isListening ? '停止语音聊天' : '开始语音聊天'}
      </button>
    </div>
  );
}

export default ChatWindow;