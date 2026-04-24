/**
 * 音频管理器
 * 负责音频的创建、播放和管理，使用节点池优化性能
 */

class AudioManager {
    constructor() {
        this.audioContext = null;
        this.notePool = new Map();
        this.activeNotes = new Map();
    }

    /**
     * 初始化音频上下文
     * 延迟初始化，避免在页面加载时就创建音频上下文
     */
    init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }

    /**
     * 创建或获取音频节点
     * 使用节点池复用音频节点，避免频繁创建和销毁
     * @param {number} frequency - 音符频率
     * @returns {Object} 包含振荡器和增益节点的对象
     */
    getOrCreateNoteNodes(frequency) {
        const key = frequency.toString();
        
        if (this.notePool.has(key)) {
            return this.notePool.get(key);
        }

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = AppConfig.audio.oscillatorType;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

        gainNode.gain.setValueAtTime(AppConfig.audio.initialGain, this.audioContext.currentTime);

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start();

        const nodes = { oscillator, gainNode, isPlaying: false };
        this.notePool.set(key, nodes);
        
        return nodes;
    }

    /**
     * 播放音符
     * @param {number} frequency - 音符频率
     * @param {number} duration - 音符持续时间（毫秒），可选
     */
    playNote(frequency, duration = null) {
        this.init();
        
        const nodes = this.getOrCreateNoteNodes(frequency);
        const key = frequency.toString();
        const now = this.audioContext.currentTime;

        if (nodes.isPlaying) {
            this.stopNote(frequency, true);
        }

        nodes.gainNode.gain.cancelScheduledValues(now);
        nodes.gainNode.gain.setValueAtTime(AppConfig.audio.initialGain, now);
        nodes.gainNode.gain.linearRampToValueAtTime(
            AppConfig.audio.peakGain, 
            now + AppConfig.audio.attackTime
        );

        nodes.isPlaying = true;
        this.activeNotes.set(key, nodes);

        if (duration) {
            setTimeout(() => {
                this.stopNote(frequency);
            }, duration);
        }
    }

    /**
     * 停止音符
     * @param {number} frequency - 音符频率
     * @param {boolean} immediate - 是否立即停止（不使用淡出）
     */
    stopNote(frequency, immediate = false) {
        const key = frequency.toString();
        const nodes = this.notePool.get(key);
        
        if (!nodes || !nodes.isPlaying) return;

        const now = this.audioContext.currentTime;
        
        if (immediate) {
            nodes.gainNode.gain.setValueAtTime(AppConfig.audio.initialGain, now);
        } else {
            nodes.gainNode.gain.cancelScheduledValues(now);
            nodes.gainNode.gain.setValueAtTime(nodes.gainNode.gain.value, now);
            nodes.gainNode.gain.linearRampToValueAtTime(
                AppConfig.audio.initialGain, 
                now + AppConfig.audio.releaseTime
            );
        }

        nodes.isPlaying = false;
        this.activeNotes.delete(key);
    }

    /**
     * 停止所有正在播放的音符
     */
    stopAll() {
        this.activeNotes.forEach((nodes, key) => {
            this.stopNote(parseFloat(key));
        });
    }

    /**
     * 清理所有音频资源
     */
    cleanup() {
        this.stopAll();
        this.notePool.forEach((nodes) => {
            try {
                nodes.oscillator.stop();
                nodes.oscillator.disconnect();
                nodes.gainNode.disconnect();
            } catch (e) {
                console.warn('清理音频节点时出错:', e);
            }
        });
        this.notePool.clear();
        this.activeNotes.clear();
        
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
    }
}

const audioManager = new AudioManager();
