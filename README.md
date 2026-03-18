# API Mock Server

<p align="center">
  <strong>轻量级API模拟服务器 | Lightweight API Mock Server</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18+-green" alt="Node.js 18+">
  <img src="https://img.shields.io/badge/TypeScript-5.4-blue" alt="TypeScript 5.4">
  <img src="https://img.shields.io/badge/License-MIT-yellow" alt="MIT License">
</p>

<p align="center">
  <a href="#english">English</a> | <a href="#中文">中文</a>
</p>

---

<a name="english"></a>
## English

A lightweight API mock server for frontend development. Define your API mocks with simple files, perfect for frontend developers who need to prototype without a real backend.

### ✨ Features

- 📁 **File-Based Routing** - Create mock APIs with simple files
- 🔄 **Hot Reload** - Changes reflect instantly without restart
- 🌐 **CORS Enabled** - Works with any frontend framework
- ⏱️ **Delay Simulation** - Simulate network latency
- 🎯 **Zero Config** - Works out of the box

### 📦 Installation

```bash
npm install -g api-mock-server
```

### 🚀 Usage

```bash
# Start with default settings (port 3001, prefix /api)
api-mock

# Custom port and prefix
api-mock ./mocks --port 8080 --prefix /api/v1

# With response delay (500ms)
api-mock ./mocks --delay 500

# Disable file watching
api-mock ./mocks --no-watch
```

### 📁 Mock File Examples

#### JSON Mock

Create `mocks/GET_users.json`:
```json
[
  { "id": 1, "name": "Alice", "email": "alice@example.com" },
  { "id": 2, "name": "Bob", "email": "bob@example.com" }
]
```

Access: `GET http://localhost:3001/api/users`

#### Dynamic Mock (JavaScript)

Create `mocks/GET_users.js`:
```javascript
export default (req, res) => {
  const { page = 1, limit = 10 } = req.query

  res.json({
    data: [
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' }
    ],
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total: 100
    }
  })
}
```

#### POST Mock

Create `mocks/POST_users.js`:
```javascript
export default (req, res) => {
  const { name, email } = req.body

  res.status(201).json({
    id: Date.now(),
    name,
    email,
    createdAt: new Date().toISOString()
  })
}
```

### 📋 File Naming Convention

| Filename | Method | Path |
|----------|--------|------|
| `GET_users.json` | GET | `/api/users` |
| `POST_users.js` | POST | `/api/users` |
| `GET_users_id.json` | GET | `/api/users/:id` |
| `PUT_users_id.js` | PUT | `/api/users/:id` |
| `DELETE_users_id.js` | DELETE | `/api/users/:id` |

### ⚙️ CLI Options

| Option | Description | Default |
|--------|-------------|---------|
| `[dir]` | Mock files directory | `mocks` |
| `-p, --port <number>` | Server port | `3001` |
| `--prefix <string>` | API prefix | `/api` |
| `-d, --delay <number>` | Response delay (ms) | `0` |
| `--no-watch` | Disable file watching | `false` |

### 🛠 Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js + TypeScript | Runtime & Language |
| Express | HTTP Server |
| Chokidar | File Watching |
| Chalk | Terminal Styling |

### 📄 License

[MIT](LICENSE)

---

<a name="中文"></a>
## 中文

轻量级API模拟服务器，专为前端开发设计。使用简单的文件定义API模拟，无需真实后端即可快速原型开发。

### ✨ 特性

- 📁 **文件式路由** - 用简单文件创建模拟API
- 🔄 **热重载** - 修改即时生效，无需重启
- 🌐 **CORS支持** - 兼容任何前端框架
- ⏱️ **延迟模拟** - 模拟网络延迟
- 🎯 **零配置** - 开箱即用

### 📦 安装

```bash
npm install -g api-mock-server
```

### 🚀 使用

```bash
# 默认设置启动（端口3001，前缀/api）
api-mock

# 自定义端口和前缀
api-mock ./mocks --port 8080 --prefix /api/v1

# 添加响应延迟（500ms）
api-mock ./mocks --delay 500

# 禁用文件监听
api-mock ./mocks --no-watch
```

### 📁 Mock文件示例

#### JSON Mock

创建 `mocks/GET_users.json`：
```json
[
  { "id": 1, "name": "Alice", "email": "alice@example.com" },
  { "id": 2, "name": "Bob", "email": "bob@example.com" }
]
```

访问：`GET http://localhost:3001/api/users`

#### 动态Mock（JavaScript）

创建 `mocks/GET_users.js`：
```javascript
export default (req, res) => {
  const { page = 1, limit = 10 } = req.query

  res.json({
    data: [
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' }
    ],
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total: 100
    }
  })
}
```

#### POST Mock

创建 `mocks/POST_users.js`：
```javascript
export default (req, res) => {
  const { name, email } = req.body

  res.status(201).json({
    id: Date.now(),
    name,
    email,
    createdAt: new Date().toISOString()
  })
}
```

### 📋 文件命名规范

| 文件名 | 方法 | 路径 |
|--------|------|------|
| `GET_users.json` | GET | `/api/users` |
| `POST_users.js` | POST | `/api/users` |
| `GET_users_id.json` | GET | `/api/users/:id` |
| `PUT_users_id.js` | PUT | `/api/users/:id` |
| `DELETE_users_id.js` | DELETE | `/api/users/:id` |

### ⚙️ 命令行选项

| 选项 | 描述 | 默认值 |
|------|------|--------|
| `[dir]` | Mock文件目录 | `mocks` |
| `-p, --port <number>` | 服务器端口 | `3001` |
| `--prefix <string>` | API前缀 | `/api` |
| `-d, --delay <number>` | 响应延迟(ms) | `0` |
| `--no-watch` | 禁用文件监听 | `false` |

### 🛠 技术栈

| 技术 | 用途 |
|------|------|
| Node.js + TypeScript | 运行时与语言 |
| Express | HTTP服务器 |
| Chokidar | 文件监听 |
| Chalk | 终端样式 |

### 📄 许可证

[MIT](LICENSE)

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/Carlos-Zen">Carlos-Zen</a>
</p>