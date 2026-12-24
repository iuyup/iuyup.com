# selfweb

个人主页与博客项目，线上站点：[www.iuyup.com](https://www.iuyup.com)。

首页采用卡片式布局，集中展示个人介绍、项目、音乐、博客和随记。中英文内容都是仓库里的 Markdown 文件。

## 技术栈

- Next.js 16、React 19、TypeScript
- Tailwind CSS
- Markdown / MDX
- 可选的 Go API：聊天和留言板等有状态功能

## 内容与服务

- 文章：`content/posts/`，英文版 `content/en/posts/`
- 随心：`content/notes/`，英文版 `content/en/notes/`
- 图片：`public/picture/`
- Go API：`services/api-go/`，使用方式见该目录的 [README](services/api-go/README.md)

## 发布文章

在 Obsidian 写完后，把文件放进对应目录并合并到 `main`，网站和聊天检索会一起自动部署。**文件放进目录就会公开**，草稿留在 Obsidian 里。

文件名就是网址，发布后不要改。文件开头需要这段信息，其中 `title` 和 `date` 必填：

```yaml
---
title: 文章标题
date: 2026-12-24
updated: 2026-12-25 # 可选，有实质修改时填写
summary: 一两句话的摘要，用于列表、搜索结果和 RSS
image: /picture/my-post/cover.jpg # 可选，封面
tags:
  - AI
---
```

- 图片放进 `public/picture/<文章名>/`，正文写成 `![说明](/picture/<文章名>/图.jpg)`。Obsidian 的 `![[图片]]` 不会显示，需要改写；`[[双链]]` 会变成普通文字。
- 英文版另加一行 `sourceSlug: 中文文件名`（不带 `.md`），语言切换和搜索引擎靠它找到对应的中文版。
- `npm test` 会检查必填信息、图片和中英对应关系，CI 也会运行。

## 验证

每次推送都会由 GitHub Actions（`.github/workflows/ci.yml`）运行前端的 lint、测试、构建，以及 Go 的 vet 和测试。本地可单独运行：

- `npm test`：聊天请求、流中断、文章文件和浏览量测试。
- `npm run lint` 与 `npm run build`：前端检查和生产构建。构建需要访问 Google Fonts。
- 在 `services/api-go` 执行 `go test ./...` 和 `go vet ./...`。
- 浏览器检查：安装 Playwright 后，先运行 `npm start -- --port 3018`，再运行 `node scripts/verify-browser.cjs`。默认使用本机 Edge；可通过 `PLAYWRIGHT_MODULE` 指定已有 Playwright 安装。测试会模拟所有交互 API，不调用付费模型或写入站点数据。

中英文使用独立根布局，切换语言时会重新加载页面，现有网址保持不变。
