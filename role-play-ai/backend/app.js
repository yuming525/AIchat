const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
require("dotenv").config();
const OpenAI = require("openai");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./models/User");

const app = express();
app.use(cors());
app.use(express.json());

// 加载角色数据
const charactersDB = JSON.parse(
  fs.readFileSync(path.join(__dirname, "characters.json"), "utf-8")
);

// 初始化 OpenAI 客户端
const openai = new OpenAI({
  apiKey: "sk-930c905469dd424fa5ea449cff8c2523",
  baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1",
});

// 搜索角色
app.get("/api/search", (req, res) => {
  const name = req.query.name.toLowerCase();
  const results = charactersDB.filter((char) =>
    char.name.toLowerCase().includes(name)
  );
  res.json(results);
});

// 处理聊天请求
app.post("/api/chat", async (req, res) => {
  const { characterName, message } = req.body;
  console.log("处理聊天请求:", characterName, message);

  // 找到对应角色
  const character = charactersDB.find((char) => char.name === characterName);

  if (!character) {
    return res.status(404).json({ error: "Character not found" });
  }

  // 调用 LLM 模型生成回复
  const response = await generateLLMResponse(character, message);
  res.json({ reply: response });
});

// 调用 LLM 模型生成回复
async function generateLLMResponse(character, message) {
  const systemPrompt = `你是一个${character.name}，拥有以下技能：${character.skills.join(", ")}。根据你的身份和技能，回答用户的问题。`;
  
  try {
    const completion = await openai.chat.completions.create({
      model: "qwen-plus",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
    });

    // 返回生成的文本或默认错误消息
    return completion.choices[0]?.message?.content || "抱歉，我暂时无法回答你的问题。";
  } catch (error) {
    console.error("Error calling DashScope API:", error.response ? error.response.data : error.message);
    return "抱歉啊，我暂时无法回答你的问题。";
  }
}

// 注册接口
app.post("/api/register", async (req, res) => {
  const { username, password } = req.body;

  try {
    // 检查用户名是否已存在
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) {
      return res.status(400).json({ error: "用户名已存在" });
    }

    // 创建新用户
    await User.create({ username, password });
    res.status(201).json({ message: "注册成功" });
  } catch (error) {
    console.error("注册失败:", error);
    res.status(500).json({ error: "服务器错误" });
  }
});

// 登录接口
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    // 查找用户
    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(400).json({ error: "用户名或密码错误" });
    }

    // 验证密码
    const isValid = await user.isValidPassword(password);
    if (!isValid) {
      return res.status(400).json({ error: "用户名或密码错误" });
    }

    // 登录成功
    res.json({ message: "登录成功" });
  } catch (error) {
    console.error("登录失败:", error);
    res.status(500).json({ error: "服务器错误" });
  }
});

// 同步数据库模型
User.sync({ force: true })
  .then(() => {
    console.log("数据库同步成功");
  })
  .catch((err) => {
    console.error("数据库同步失败:", err);
  });

// 启动服务器
const PORT = 5001;
app.listen(PORT, () =>
  console.log(`Backend running on http://localhost:${PORT}`)
);