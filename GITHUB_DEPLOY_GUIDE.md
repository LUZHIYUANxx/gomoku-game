# 五子棋网页版 - GitHub 部署指南

恭喜你！我已经帮你完成了最困难的“本地代码准备”工作。现在你只需要按照以下 4 个步骤操作，就可以获得你的游戏网址了。

## 第一步：在 GitHub 上创建仓库
1. 登录你的 [GitHub 账号](https://github.com)。
2. 点击右上角的 **+** 号，选择 **New repository**。
3. 在 **Repository name** (仓库名) 输入框中填入：`gomoku-game` (或者你喜欢的名字)。
4. 确保选择 **Public** (公开)，否则别人无法访问你的游戏。
5. **重要**：不要勾选 "Add a README file" 或其他初始化选项（因为我已经帮你准备好了）。
6. 点击底部的 **Create repository** 绿色按钮。

## 第二步：上传代码
创建成功后，你会看到一个全是代码命令的页面。请在其中找到 **"…or push an existing repository from the command line"** 这一栏。

你会看到类似这样的 3 行代码（注意：`你的用户名` 会是你自己的名字）：

```bash
git remote add origin https://github.com/你的用户名/gomoku-game.git
git branch -M main
git push -u origin main
```

**操作方法：**
1. 复制这 3 行代码。
2. 回到你的电脑文件夹 `d:\python\学习\study\gomoku_web`。
3. 在空白处**右键**，选择 **Git Bash Here** (或者 **Open in Terminal** / **在终端中打开**)。
4. 粘贴刚才复制的代码，并按回车运行。
   - *注意：如果是第一次使用，GitHub 可能会弹窗让你输入账号密码登录，照做即可。*
5. 等待运行完成，如果没有报错，说明上传成功！

## 第三步：开启网页服务 (GitHub Pages)
1. 回到 GitHub 的仓库页面，点击上方的 **Settings** (设置) 按钮。
2. 在左侧菜单栏中找到 **Pages** (或者在 "Code and automation" 下)。
3. 在 **Build and deployment** 下的 **Source** 部分：
   - 将 **Branch** (分支) 这里的 `None` 改为 `main`。
   - 文件夹保持为 `/ (root)`。
4. 点击 **Save** (保存)。

## 第四步：获取游戏链接
1. 保存后，页面顶部会出现一条提示，大概等待 1-2 分钟。
2. 刷新页面，你会看到类似这样的提示：
   > **Your site is live at...**
3. 这个链接（通常是 `https://你的用户名.github.io/gomoku-game/`）就是你的游戏网址！
4. 复制发给朋友，他们就可以玩了！

---
**常见问题：**
- **问**：上传时提示出错？
- **答**：请确保你在第二步中完整复制了那是三行代码。如果还是不行，请截图告诉我报错信息。
