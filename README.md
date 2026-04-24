# 简易钢琴键盘

一个基于浏览器的在线钢琴键盘应用，支持鼠标点击、键盘演奏，并内置经典简谱库。

## 功能特性

- 🎹 8 个白键钢琴键盘（C D E F G A B C1），使用 Web Audio API 实时合成音效
- ⌨️ 键盘快捷键支持（`A-K` 或 `1-8`）
- 🎵 内置简谱库，包含小星星、欢乐颂、生日歌、两只老虎
- 🔍 本地搜索 + 百度联网搜索简谱
- ▶️ 简谱自动播放，演奏时高亮对应音符
- 📱 响应式布局，适配桌面和移动端

## 使用方法

直接用浏览器打开 `onlinemusicV4.html` 即可，无需安装任何依赖。

```bash
# 直接双击文件，或通过命令行打开
start onlinemusicV4.html   # Windows
open onlinemusicV4.html    # macOS
```

## 键盘映射

| 键盘按键 | 音符 | 简谱数字 |
|---------|------|---------|
| A / 1   | C    | 1       |
| S / 2   | D    | 2       |
| D / 3   | E    | 3       |
| F / 4   | F    | 4       |
| G / 5   | G    | 5       |
| H / 6   | A    | 6       |
| J / 7   | B    | 7       |
| K / 8   | C1   | 1'      |

## 技术栈

- 原生 HTML / CSS / JavaScript（单文件，无构建工具）
- [Tailwind CSS](https://tailwindcss.com/) v3（CDN）
- [Font Awesome](https://fontawesome.com/) 4.7（CDN）
- Web Audio API（浏览器原生）

## 浏览器兼容性

支持所有现代浏览器（Chrome、Firefox、Edge、Safari）。需要浏览器支持 Web Audio API。
