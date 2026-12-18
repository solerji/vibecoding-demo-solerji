# vibecoding-demo-solerji

用 AI 直接写出可运行的小例子，每个例子一个目录、零依赖、打开就能看。

## 例子索引

| 目录 | 内容 | 技术点 |
| --- | --- | --- |
| [examples/01-hello](examples/01-hello/index.html) | 一个渐变大标题的落地页 | 纯 HTML/CSS、`clamp()`、径向渐变 |
| [examples/02-todo](examples/02-todo/index.html) | 待办清单，可勾选、可删除 | 原生 JS、DOM 操作、`localStorage` 持久化 |
| [examples/03-api](examples/03-api/index.html) | 拉取 GitHub 仓库列表 | `fetch`、`async/await`、加载态与错误态 |

## 本地预览

直接双击任意 `index.html` 即可。想用本地服务器（更接近真实环境）：

```bash
cd /workspace
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000/examples/02-todo/
```

## 新增一个例子的流程

```bash
mkdir -p examples/04-你的例子
# 写 examples/04-你的例子/index.html
```

然后在上面「例子索引」表格里补一行。约定：

- 目录名用 `序号-英文短名`，不出现中文和空格
- 一个例子一个 `index.html` 入口，样式和脚本内联，不引外部依赖
- 需要第三方库时用 CDN，并在 README 表格里注明

## 提交并推送

```bash
git add -A
git commit -m "feat: 新增 xxx 例子"
git push origin HEAD
```

当前开发分支是 `trae/agent-MK7lQG`，确认没问题后再合并进 `main`：

```bash
git checkout main
git merge trae/agent-MK7lQG
git push origin main
```

## 部署到自己的服务器

静态例子可以直接 rsync 上去：

```bash
rsync -avz --delete examples/ user@你的服务器IP:/var/www/vibe/
```

注意：本环境不允许 SSH 直连外网，rsync/ssh 需要在你的本地机器或服务器上执行。
