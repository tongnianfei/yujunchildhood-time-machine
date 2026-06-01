# 🎮 童年时光机游戏 - GitHub 部署指南

## 部署步骤

### 1. 在 GitHub 上创建新仓库

1. 打开 https://github.com/new
2. 仓库名称建议：`childhood-time-machine`
3. 选择 "Public" 公开仓库
4. 不要勾选 "Initialize this repository with a README"

### 2. 上传文件

进入你的仓库页面，点击 "Add file" -> "Upload files"

上传以下文件：
- `index.html` - 主页面
- `style.css` - 样式文件
- `game.js` - 游戏逻辑

### 3. 配置 GitHub Pages

1. 在仓库页面，点击 "Settings"
2. 滚动到 "Pages" 选项
3. 在 "Source" 下拉菜单中选择：
   - Branch: `main`
   - Folder: `/ (root)`
4. 点击 "Save"

### 4. 访问游戏

部署完成后，访问地址格式为：
```
https://你的GitHub用户名.github.io/仓库名/
```

## 文件说明

| 文件 | 说明 |
|------|------|
| `index.html` | 游戏主页面，包含所有站点内容和多媒体元素 |
| `style.css` | 复古终端风格样式，响应式设计 |
| `game.js` | 完整游戏逻辑，5站互动流程 |

## 游戏特色

- 📟 终端风格开场动画
- 🕹️ 5站互动游戏流程
- 🖼️ 图片展示功能（90年代深圳老照片）
- 🔊 声音密码关卡
- 📱 移动端响应式设计

## 注意事项

1. 图片使用网络图片服务，无需上传本地图片
2. 音频文件使用 `<audio>` 标签，浏览器会自动处理兼容性
3. 如果需要添加自定义背景音乐，将 `bgm.mp3` 放入 `audio/` 目录并上传

---

🎈 祝你游戏愉快！六一儿童节快乐！
