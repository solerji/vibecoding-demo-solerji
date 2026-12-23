# 周易命理 · 八字排盘与易数占卜 APP

基于 Vite + React + TypeScript 的移动端优先单页应用，支持 **网页 PWA 安装** 与 **Capacitor 打包 Android APK**，所有计算均在浏览器本地完成，无需后端服务。

## 功能一览

| 模块 | 功能 |
| --- | --- |
| 八字排盘 | 公历/农历输入、四柱干支、藏干十神、纳音、十二长生、旬空、五行旺衰、身强身弱与喜用神、神煞、大运流年、当日黄历宜忌、生辰档案 |
| 六十四卦 | 三枚铜钱六爻摇卦（老阴/老阳动爻）、本卦与变卦、六爻爻辞与小象、六十四卦全文检索（卦辞/彖辞/大象/爻辞） |
| 小六壬 | 农历年月日时起卦、随机起卦、三宫（月/日/时）排位、六神断语、按求财/婚姻/出行/失物/疾病/官司/工作/学业分类参断 |
| 梅花易数 | 随机摇签、数字起卦、时间起卦、先天八卦数、体用生克、本卦/互卦/变卦/错卦/综卦、签等与应期 |
| 命笺档案 | 本机 localStorage 保存排盘与占卜历史，支持筛选、回看、载入与清理 |

## 本地开发

```bash
npm install
npm run dev        # 开发服务器 http://localhost:5173
npm run build      # 类型检查 + 打包到 dist/
npm run preview    # 预览生产包
```

## 网页 / 手机使用

### 方式一：PWA（最快，无需应用商店）
1. 执行 `npm run build`，将 `dist/` 部署到任意静态托管（GitHub Pages、Nginx、对象存储等）。
2. 手机浏览器打开部署地址：
   - Android Chrome：菜单 →「安装应用 / 添加到主屏幕」
   - iPhone Safari：分享 →「添加到主屏幕」
3. 支持离线打开（Service Worker 缓存）。

推送到 `main` 分支后，仓库自带 GitHub Actions 会自动构建并发布到 GitHub Pages（需在仓库 Settings → Pages 中把 Build and deployment 的 Source 设为 `GitHub Actions`）。

### 方式二：打包 Android APK（Capacitor）
需本机安装 **JDK 17+**、**Android Studio / Android SDK**，并设置 `ANDROID_HOME`：

```bash
npm install
npm run cap:init        # 首次生成 android/ 目录（已自动生成后可跳过）
npm run build:android   # 同步 dist 并构建 APK
```

产物路径：`android/app/build/outputs/apk/debug/app-debug.apk`。
也可执行 `npm run cap:open` 用 Android Studio 打开工程打包正式签名包。

> iOS 如需打包，可另行安装 `@capacitor/ios` 并执行 `npx cap add ios`。

## 算法与数据说明

- 农历、节气、四柱干支与大运基础计算使用开源库 [lunar-javascript](https://github.com/6tail/lunar-javascript)（MIT）。
- 六十四卦原文（卦辞、彖辞、大象、爻辞、小象）来自开源项目 [freizl/yijing](https://github.com/freizl/yijing)（MIT），内置于 `src/data/64gua.json`。
- 五行生克、十神、藏干、纳音、神煞、体用生克、小六壬六神断语在 `src/core/` 与 `src/data/` 中独立实现。
- 本应用为传统文化研习与娱乐工具，所有断语不构成现实决策建议。

## 目录结构

```
src/
├── core/        # 八字、六十四卦、小六壬、梅花易数、本地存储算法
├── data/        # 干支/神煞/六神断语/六十四卦原文数据
├── components/  # 各功能页面与卦象可视化组件
└── styles.css   # 国风移动端样式
public/          # PWA manifest、Service Worker、图标
.github/workflows/deploy.yml  # GitHub Pages 自动构建部署
capacitor.config.ts           # Android 打包配置
```
