import React, { useState } from 'react';
import axios from 'axios'; // 用于发送 HTTP 请求
import './LoginPage.css';

function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [modalMessage, setModalMessage] = useState(''); // 弹窗消息内容
  const [isModalOpen, setIsModalOpen] = useState(false); // 控制弹窗显示
  const [modalType, setModalType] = useState('info'); // 消息类型：'success' 或 'error'

  // 打开弹窗
  const openModal = (message, type = 'info') => {
    setModalMessage(message);
    setModalType(type); // 设置消息类型
    setIsModalOpen(true);
  };

  // 关闭弹窗
  const closeModal = () => {
    setIsModalOpen(false);
  };

  // 处理登录
  const handleLogin = async () => {
    if (!username || !password) {
      openModal('用户名和密码不能为空！', 'error');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5001/api/login', {
        username,
        password,
      });

      if (response.data.message === '登录成功') {
        onLogin(); // 调用父组件的登录回调
      }
    } catch (error) {
      console.error('登录失败:', error.response ? error.response.data : error.message);
      openModal('用户名或密码错误', 'error');
    }
  };

  // 处理注册
  const handleRegister = async () => {
    if (!username || !password) {
      openModal('用户名和密码不能为空！', 'error');
      return;
    }

    try {
      const response = await axios.post('http://localhost:5001/api/register', {
        username,
        password,
      });

      if (response.data.message === '注册成功') {
        openModal('注册成功，请登录！', 'success');
      }
    } catch (error) {
      console.error('注册失败:', error.response ? error.response.data : error.message);
      openModal('注册失败：' + (error.response?.data?.error || '未知错误'), 'error');
    }
  };

  return (
    <div className="login-container">
      {/* 弹窗 */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <p className={`modal-message ${modalType}`}>{modalMessage}</p>
            <button onClick={closeModal}>关闭</button>
          </div>
        </div>
      )}

      <h1 className="logo">AI CHAT</h1>
      <div className="form-group">
        <input
          type="text"
          placeholder="用户名"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>
      <div className="form-group">
        <input
          type="password"
          placeholder="密码"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <div className="button-group">
        <button className="login-button" onClick={handleLogin}>
          登录
        </button>
        <button className="register-button" onClick={handleRegister}>
          注册
        </button>
      </div>
    </div>
  );
}

export default LoginPage;