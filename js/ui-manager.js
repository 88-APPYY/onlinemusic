/**
 * UI管理器
 * 负责DOM操作、动画和用户界面交互，优化性能
 */

class UIManager {
    constructor() {
        this.elements = {};
        this.keyElements = [];
        this.animationFrameId = null;
        this.pendingAnimations = [];
    }

    /**
     * 初始化UI管理器
     * 缓存所有DOM元素引用，避免重复查询
     */
    init() {
        this.cacheElements();
        this.createKeyboard();
        this.bindEvents();
    }

    /**
     * 缓存DOM元素
     */
    cacheElements() {
        this.elements = {
            keyboard: document.querySelector(DOMSelectors.keyboard),
            noteDisplay: document.querySelector(DOMSelectors.noteDisplay),
            noteName: document.querySelector(DOMSelectors.noteName),
            sheetSearch: document.querySelector(DOMSelectors.sheetSearch),
            searchBtn: document.querySelector(DOMSelectors.searchBtn),
            searchBtn1: document.querySelector(DOMSelectors.searchBtn1),
            sheetTitle: document.querySelector(DOMSelectors.sheetTitle),
            sheetContent: document.querySelector(DOMSelectors.sheetContent),
            playSheetBtn: document.querySelector(DOMSelectors.playSheetBtn),
            stopSheetBtn: document.querySelector(DOMSelectors.stopSheetBtn),
            popularSheets: document.querySelectorAll(DOMSelectors.popularSheets)
        };
    }

    /**
     * 创建钢琴键盘
     * 使用文档片段减少DOM操作次数
     */
    createKeyboard() {
        const fragment = document.createDocumentFragment();
        this.keyElements = [];

        AppConfig.notes.forEach((note) => {
            const key = document.createElement('div');
            key.className = 'white-key flex-1 relative bg-white border-r border-gray-300 cursor-pointer transition-all duration-150 key-shadow flex flex-col items-center justify-end pb-4';
            key.dataset.note = note.name;
            key.dataset.keys = note.keys.join(',');
            key.dataset.frequency = note.frequency;
            key.dataset.number = note.number;
            key.innerHTML = `
                <span class="text-lg font-semibold text-gray-800">${note.name}</span>
                <span class="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded mt-1">${note.keys.join('/')}</span>
                <span class="text-xs text-gray-500 mt-1">${note.number}</span>
            `;

            fragment.appendChild(key);
            this.keyElements.push(key);
        });

        this.elements.keyboard.appendChild(fragment);
    }

    /**
     * 绑定事件
     * 使用事件委托减少事件监听器数量
     */
    bindEvents() {
        this.elements.keyboard.addEventListener('mousedown', (e) => {
            const key = e.target.closest('.white-key');
            if (key) {
                this.handleKeyPress(key);
            }
        });

        this.elements.keyboard.addEventListener('mouseup', (e) => {
            const key = e.target.closest('.white-key');
            if (key) {
                this.handleKeyRelease(key);
            }
        });

        this.elements.keyboard.addEventListener('mouseleave', () => {
            this.releaseAllKeys();
        });

        document.addEventListener('keydown', (e) => {
            if (e.repeat) return;
            const keyPressed = e.key.toUpperCase();
            const keyElement = this.keyElements.find(key => 
                key.dataset.keys.split(',').includes(keyPressed)
            );
            if (keyElement) {
                this.handleKeyPress(keyElement);
                e.preventDefault();
            }
        });

        document.addEventListener('keyup', (e) => {
            const keyPressed = e.key.toUpperCase();
            const keyElement = this.keyElements.find(key => 
                key.dataset.keys.split(',').includes(keyPressed)
            );
            if (keyElement) {
                this.handleKeyRelease(keyElement);
            }
        });
    }

    /**
     * 处理琴键按下
     * @param {HTMLElement} keyElement - 琴键元素
     */
    handleKeyPress(keyElement) {
        if (keyElement.classList.contains('active')) return;

        const frequency = parseFloat(keyElement.dataset.frequency);
        const noteName = keyElement.dataset.note;
        const noteNumber = keyElement.dataset.number;

        keyElement.classList.add('active', 'key-shadow-active', 'bg-gray-100');
        keyElement.classList.remove('key-shadow');

        this.showNoteName(noteName);
        this.highlightSheetNote(noteNumber);

        audioManager.playNote(frequency);
    }

    /**
     * 处理琴键释放
     * @param {HTMLElement} keyElement - 琴键元素
     */
    handleKeyRelease(keyElement) {
        if (!keyElement.classList.contains('active')) return;

        const frequency = parseFloat(keyElement.dataset.frequency);

        keyElement.classList.remove('active', 'key-shadow-active', 'bg-gray-100');
        keyElement.classList.add('key-shadow');

        audioManager.stopNote(frequency);
    }

    /**
     * 释放所有琴键
     */
    releaseAllKeys() {
        this.keyElements.forEach(key => {
            if (key.classList.contains('active')) {
                this.handleKeyRelease(key);
            }
        });
        this.hideNoteName();
        this.removeSheetHighlight();
    }

    /**
     * 显示音符名称
     * 使用requestAnimationFrame优化动画
     * @param {string} noteName - 音符名称
     */
    showNoteName(noteName) {
        this.cancelAnimation();
        
        this.pendingAnimations.push(() => {
            this.elements.noteName.textContent = noteName;
            this.elements.noteDisplay.style.opacity = '1';
            this.elements.noteDisplay.style.transform = AppConfig.animation.noteDisplayTransform;
        });

        this.scheduleAnimation();
    }

    /**
     * 隐藏音符名称
     * 带有延迟效果
     */
    hideNoteName() {
        this.cancelAnimation();

        setTimeout(() => {
            this.pendingAnimations.push(() => {
                this.elements.noteDisplay.style.opacity = '0';
                this.elements.noteDisplay.style.transform = AppConfig.animation.noteDisplayResetTransform;
            });
            this.scheduleAnimation();
        }, AppConfig.playback.noteDisplayHideDelay);
    }

    /**
     * 高亮简谱中的音符
     * @param {string} number - 简谱数字
     */
    highlightSheetNote(number) {
        this.removeSheetHighlight();
        
        const elements = this.elements.sheetContent.querySelectorAll(`[data-note="${number}"]`);
        elements.forEach(el => el.classList.add('note-highlight'));
    }

    /**
     * 移除简谱中音符的高亮
     */
    removeSheetHighlight() {
        const elements = this.elements.sheetContent.querySelectorAll('.note-highlight');
        elements.forEach(el => el.classList.remove('note-highlight'));
    }

    /**
     * 显示简谱
     * @param {Object} sheet - 简谱对象
     */
    displaySheetMusic(sheet) {
        if (!sheet) {
            this.elements.sheetTitle.textContent = '未找到简谱';
            this.elements.sheetContent.innerHTML = `<p class="text-gray-500">没有找到匹配的简谱，请尝试其他关键词</p>`;
            this.elements.playSheetBtn.disabled = true;
            return;
        }

        this.elements.sheetTitle.textContent = sheet.title;

        let formattedNotes = '';
        const noteNumbers = sheet.notes.split('');

        noteNumbers.forEach(char => {
            const isNote = AppConfig.notes.some(note => note.number.includes(char) || char === "'");

            if (isNote) {
                if (char === "'") {
                    const lastNote = formattedNotes.split('<span').pop();
                    if (lastNote && lastNote.includes('data-note')) {
                        formattedNotes = formattedNotes.replace(/(<span data-note=")([^"]+)(")/g, `$1$2'$3`);
                        return;
                    }
                }
                formattedNotes += `<span data-note="${char}">${char}</span>`;
            } else {
                formattedNotes += char;
            }
        });

        this.elements.sheetContent.innerHTML = formattedNotes;
        this.elements.playSheetBtn.disabled = false;
    }

    /**
     * 搜索简谱
     * @param {string} query - 搜索关键词
     * @returns {Object|null} 匹配的简谱对象
     */
    searchSheetMusic(query) {
        query = query.trim().toLowerCase();
        if (!query) return null;

        for (const [key, sheet] of Object.entries(AppConfig.sheetMusicDB)) {
            if (key.toLowerCase().includes(query) || sheet.title.toLowerCase().includes(query)) {
                return sheet;
            }
        }
        return null;
    }

    /**
     * 计划动画帧
     */
    scheduleAnimation() {
        if (this.animationFrameId) return;
        
        this.animationFrameId = requestAnimationFrame(() => {
            this.executeAnimations();
        });
    }

    /**
     * 执行所有待处理的动画
     */
    executeAnimations() {
        while (this.pendingAnimations.length > 0) {
            const animation = this.pendingAnimations.shift();
            animation();
        }
        this.animationFrameId = null;
    }

    /**
     * 取消待处理的动画
     */
    cancelAnimation() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
        this.pendingAnimations = [];
    }

    /**
     * 更新播放按钮状态
     * @param {boolean} isPlaying - 是否正在播放
     */
    updatePlaybackButtons(isPlaying) {
        this.elements.playSheetBtn.disabled = isPlaying;
        this.elements.stopSheetBtn.disabled = !isPlaying;
    }

    /**
     * 获取琴键元素
     * @param {string} noteNumber - 简谱数字
     * @returns {HTMLElement|null} 琴键元素
     */
    getKeyElement(noteNumber) {
        return this.keyElements.find(key => key.dataset.number === noteNumber) || null;
    }
}

const uiManager = new UIManager();
