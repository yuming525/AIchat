import React from 'react';
import { createRoot } from 'react-dom/client'; 
import App from './App';

const container = document.getElementById('root');
const root = createRoot(container); // 创建根节点
root.render(<App />); // 渲染应用