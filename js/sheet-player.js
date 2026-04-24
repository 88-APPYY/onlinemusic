/**
 * 简谱播放器
 * 使用精确的时间调度算法播放简谱，避免卡顿
 */

class SheetPlayer {
    constructor() {
        this.isPlaying = false;
        this.currentSheet = null;
        this.noteSequence = [];
        this.nextNoteIndex = 0;
        this.schedulerTimer = null;
        this.lookahead = 25.0;
        this.scheduleAheadTime = 0.1;
        this.notesInQueue = [];
        this.nextNoteTime = 0.0;
        this.uiUpdateTimer = null;
    }

    /**
     * 初始化播放器
     */
    init() {
        this.bindEvents();
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        uiManager.elements.playSheetBtn.addEventListener('click', () => {
            this.startPlayback();
        });

        uiManager.elements.stopSheetBtn.addEventListener('click', () => {
            this.stopPlayback();
        });

        uiManager.elements.searchBtn.addEventListener('click', () => {
            const query = uiManager.elements.sheetSearch.value;
            const sheet = uiManager.searchSheetMusic(query);
            uiManager.displaySheetMusic(sheet);
        });

        uiManager.elements.searchBtn1.addEventListener('click', () => {
            const query = uiManager.elements.sheetSearch.value;
            const searchQuery = encodeURIComponent(query + "的简谱");
            const baiduSearchUrl = `https://www.baidu.com/s?wd=${searchQuery}`;
            window.open(baiduSearchUrl, '_blank');
        });

        uiManager.elements.sheetSearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const query = uiManager.elements.sheetSearch.value;
                const sheet = uiManager.searchSheetMusic(query);
                uiManager.displaySheetMusic(sheet);
            }
        });

        uiManager.elements.popularSheets.forEach(btn => {
            btn.addEventListener('click', () => {
                const sheetName = btn.textContent;
                uiManager.elements.sheetSearch.value = sheetName;
                uiManager.displaySheetMusic(AppConfig.sheetMusicDB[sheetName]);
            });
        });
    }

    /**
     * 开始播放简谱
     */
    startPlayback() {
        if (this.isPlaying) return;

        const currentSheetTitle = uiManager.elements.sheetTitle.textContent;
        const sheet = AppConfig.sheetMusicDB[currentSheetTitle] ||
            Object.values(AppConfig.sheetMusicDB).find(s => s.title === currentSheetTitle);

        if (!sheet) return;

        this.currentSheet = sheet;
        this.isPlaying = true;
        this.nextNoteIndex = 0;
        this.notesInQueue = [];

        audioManager.init();
        this.nextNoteTime = audioManager.audioContext.currentTime;

        this.parseSheetMusic();
        uiManager.updatePlaybackButtons(true);

        this.scheduler();
        this.startUIUpdate();
    }

    /**
     * 停止播放简谱
     */
    stopPlayback() {
        this.isPlaying = false;
        
        if (this.schedulerTimer) {
            clearTimeout(this.schedulerTimer);
            this.schedulerTimer = null;
        }

        if (this.uiUpdateTimer) {
            cancelAnimationFrame(this.uiUpdateTimer);
            this.uiUpdateTimer = null;
        }

        audioManager.stopAll();
        uiManager.removeSheetHighlight();
        uiManager.updatePlaybackButtons(false);
        uiManager.releaseAllKeys();
    }

    /**
     * 解析简谱
     * 将简谱字符串转换为音符序列
     */
    parseSheetMusic() {
        this.noteSequence = [];
        let currentNote = '';

        for (let i = 0; i < this.currentSheet.notes.length; i++) {
            const char = this.currentSheet.notes[i];

            if (char.match(/[1-7]|'/)) {
                currentNote += char;
            } else {
                if (currentNote) {
                    this.noteSequence.push({ type: 'note', value: currentNote });
                    currentNote = '';
                }
                if (char.trim()) {
                    this.noteSequence.push({ type: 'pause', value: char });
                }
            }
        }

        if (currentNote) {
            this.noteSequence.push({ type: 'note', value: currentNote });
        }
    }

    /**
     * 调度器
     * 使用预调度策略确保播放流畅
     */
    scheduler() {
        while (this.nextNoteTime < audioManager.audioContext.currentTime + this.scheduleAheadTime) {
            if (this.nextNoteIndex >= this.noteSequence.length) {
                this.stopPlayback();
                return;
            }

            const item = this.noteSequence[this.nextNoteIndex];
            
            if (item.type === 'note') {
                this.scheduleNote(item, this.nextNoteTime);
            }

            this.nextNoteTime += AppConfig.playback.noteInterval / 1000;
            this.nextNoteIndex++;
        }

        this.schedulerTimer = setTimeout(() => {
            this.scheduler();
        }, this.lookahead);
    }

    /**
     * 调度单个音符
     * @param {Object} noteItem - 音符对象
     * @param {number} time - 播放时间
     */
    scheduleNote(noteItem, time) {
        const keyElement = uiManager.getKeyElement(noteItem.value);
        
        if (keyElement) {
            const frequency = parseFloat(keyElement.dataset.frequency);
            
            this.notesInQueue.push({
                note: noteItem.value,
                time: time,
                keyElement: keyElement
            });

            audioManager.init();
            
            const nodes = audioManager.getOrCreateNoteNodes(frequency);
            const now = audioManager.audioContext.currentTime;

            if (time < now) {
                time = now + 0.01;
            }

            nodes.gainNode.gain.setValueAtTime(AppConfig.audio.initialGain, time);
            nodes.gainNode.gain.linearRampToValueAtTime(
                AppConfig.audio.peakGain,
                time + AppConfig.audio.attackTime
            );
            nodes.gainNode.gain.setValueAtTime(
                AppConfig.audio.peakGain,
                time + AppConfig.playback.noteReleaseDelay / 1000 - AppConfig.audio.releaseTime
            );
            nodes.gainNode.gain.linearRampToValueAtTime(
                AppConfig.audio.initialGain,
                time + AppConfig.playback.noteReleaseDelay / 1000
            );
        }
    }

    /**
     * 开始UI更新循环
     * 使用requestAnimationFrame同步UI与音频
     */
    startUIUpdate() {
        const updateUI = () => {
            if (!this.isPlaying) return;

            const currentTime = audioManager.audioContext.currentTime;
            
            while (this.notesInQueue.length && this.notesInQueue[0].time < currentTime) {
                const noteInfo = this.notesInQueue.shift();
                
                uiManager.handleKeyPress(noteInfo.keyElement);
                
                setTimeout(() => {
                    uiManager.handleKeyRelease(noteInfo.keyElement);
                }, AppConfig.playback.noteReleaseDelay);
            }

            this.uiUpdateTimer = requestAnimationFrame(updateUI);
        };

        this.uiUpdateTimer = requestAnimationFrame(updateUI);
    }
}

const sheetPlayer = new SheetPlayer();
