# 周易命理 · 八字排盘与易数占卜 APP

基于 Vite + React + TypeScript 的移动端优先单页应用，支持 **网页 PWA 安装** 与 **Capacitor 打包 Android APK**，所有计算均在浏览器本地完成，无需后端服务。

## 功能一览

| 模块 | 功能 |
| --- | --- |
| 八字排盘 | 公历/农历输入、四柱干支、藏干十神、纳音、十二长生、旬空、五行旺衰、身强身弱与喜用神、神煞、大运流年、当日黄历宜忌、生辰档案 |
| 六十四卦 | 三枚铜钱六爻摇卦（老阴/老阳动爻）、本卦与变卦、六爻爻辞与小象、六十四卦全文检索（卦辞/彖辞/大象/爻辞） |
| 小六壬 | 农历年月日时起卦、随机起卦、三宫（月/日/时）排位、六神断语、按求财/婚姻/出行/失物/疾病/官司/工作/学业分类参断 |
| 梅花易数 | 随机摇签、数字起卦、时间起卦、先天八卦数、体用生克、本卦/互卦/变卦/错卦/综卦、签等与应期 |
| 塔罗占卜 | **标准韦特 78 张**（22 大阿卡纳 + 56 小阿卡纳，正/逆位）与 **雷诺曼 36 张**；单张 / 三张 / 五张十字 / 凯尔特十字（10 张）/ 雷诺曼九宫（9 张）；基础牌义免费，会员深度解牌含逐位详析、感情事业分读、相邻牌连读与行动清单；全牌典速查 |
| 会员解牌 | 体验 / 月度 / 季度 / 年度方案，兑换码自助开通，免费用户每日 1 次深度解牌体验，会员不限次并解锁专属牌阵 |
| 内嵌专业解卦（会员） | **每个大类结果下方即见判词**：摇出卦/签/牌或排出八字后，输入具体问题即可实时重解（不重新起卦）；自动识别 12 类问事方向并取用神，依《卜筮正宗》《增删卜易》《梅花易数》《小六壬》《渊海子平》《滴天髓》及韦特/雷诺曼体例分层解读、标注出处，给出应期线索与行动建议；会员自动解锁全部分层，免费用户可见一句话判词并享每日 1 次启封体验 |
| 命笺档案 | 本机 localStorage 保存排盘与占卜历史，支持筛选、回看、载入与清理 |

## 日期时间输入规范

所有需要输入日期时间的位置（八字排盘、小六壬起卦、梅花易数时间起卦）统一使用 `YYYY-MM-DD HH:mm`（24 小时制，月/日/时/分必须两位数），并做严格校验：

- 公历：校验真实月份天数与闰年（如 `2026-02-29` 无效、`2024-02-29` 有效）；
- 农历：校验当年闰月与农历月实际天数（29 或 30 天），支持「闰月」勾选；
- 输入不合法时实时提示错误并禁用起盘/起卦按钮，不允许提交导致计算异常。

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

## 会员开通与配置

当前为**本地兑换码模式**（无需后端即可使用）：

- 内置演示码：`ZHOUYI7DAY`（7 天体验）、`TAROTMONTH`（30 天月度）、`TAROTYEAR`（365 天年度），在「会员解牌」页兑换；
- 可通过环境变量扩展正式兑换码与客服微信号（放在 `.env.local`）：

```env
VITE_CONTACT_WECHAT=your_wechat_id
VITE_VIP_CODES={"VIP2026ABCD":{"plan":"month","days":30,"label":"月度会员"}}
```

- 若需**自动收款、跨设备会员同步、防篡改校验**，可将 `src/core/membership.ts` 中的兑换校验切换为云端 API（设置 `VITE_VIP_API_BASE`），并在 WorkBuddy 云服务中启用用户认证与支付能力。

## 算法与数据说明

- 农历、节气、四柱干支与大运基础计算使用开源库 [lunar-javascript](https://github.com/6tail/lunar-javascript)（MIT）。
- 六十四卦原文（卦辞、彖辞、大象、爻辞、小象）来自开源项目 [freizl/yijing](https://github.com/freizl/yijing)（MIT），内置于 `src/data/64gua.json`。
- 五行生克、十神、藏干、纳音、神煞、体用生克、小六壬六神断语在 `src/core/` 与 `src/data/` 中独立实现。
- 本应用为传统文化研习与娱乐工具，所有断语不构成现实决策建议。

## 目录结构

```
src/
├── core/        # 八字、六十四卦、小六壬、梅花易数、塔罗、日期校验、会员权益、本地存储
├── data/        # 干支/神煞/六神断语/六十四卦原文/韦特78张/雷诺曼36张数据
├── components/  # 各功能页面与卦象可视化组件
└── styles.css   # 国风移动端样式
public/          # PWA manifest、Service Worker、图标
.github/workflows/deploy.yml  # GitHub Pages 自动构建部署
capacitor.config.ts           # Android 打包配置
```
