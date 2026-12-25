# Poboking PR 看板

实时调用 GitHub REST API，展示 [Poboking](https://github.com/Poboking) 在多个开源项目中 Pull Request 状态的二次元风格活跃看板，基于 Material 3 设计语言。

**在线体验：<https://37ryfwocnex75ybue1a.traesite.cn>**

## 功能

- 浏览器直接调用 GitHub REST API，无第三方代理：
  - `GET https://api.github.com/users/Poboking`
  - `GET https://api.github.com/search/issues?q=author:Poboking+type:pr`
- PR 状态总览：全部 / 已合并 / 进行中 / 已关闭、合并率与覆盖仓库数
- 最近 20 周 PR 创建活跃热力图
- PR 卡片列表：仓库、标题、状态、标签、评论与回应数、相对时间
- 状态筛选、关键词搜索（仓库 / 标题 / `#编号` / 标签）、多种排序
- PR 详情弹窗与一键跳转 GitHub
- 二次元樱花主题 Material 3 UI：飘落花瓣、渐变头像环、数字滚动、卡片错落入场、深浅色主题、响应式与 `prefers-reduced-motion`
- 匿名 API 配额不足时自动回退到本机缓存或内置快照；可在页面右上角填入只读 Token 提升配额（仅保存在浏览器 `localStorage`）

## 本地运行

纯静态站点，无需构建。直接打开 `index.html`，或用任意静态服务器预览：

```bash
npx serve .
```

## 目录结构

```text
.
├── index.html          # 页面结构
├── styles.css          # Material 3 设计 token 与动效
├── app.js              # GitHub API 数据层与交互
├── assets/avatar.png   # GitHub 头像
└── data/snapshot.js    # 离线兜底快照（构建时从 GitHub REST API 获取）
```

## 说明

- 这是一个真实的 GitHub API 集成示例，用于申请 GitHub Developer Program。
- 页面不包含任何密钥；所有数据请求均在访问者浏览器中直接发往 `api.github.com`。
