/**
 * 应用配置常量
 * 集中管理所有配置数据，便于维护和修改
 */

const AppConfig = {
    /**
     * 音符配置
     * 定义所有可播放的音符及其属性
     */
    notes: [
        { name: 'C', keys: ['A', '1'], frequency: 261.63, number: '1' },
        { name: 'D', keys: ['S', '2'], frequency: 293.66, number: '2' },
        { name: 'E', keys: ['D', '3'], frequency: 329.63, number: '3' },
        { name: 'F', keys: ['F', '4'], frequency: 349.23, number: '4' },
        { name: 'G', keys: ['G', '5'], frequency: 392.00, number: '5' },
        { name: 'A', keys: ['H', '6'], frequency: 440.00, number: '6' },
        { name: 'B', keys: ['J', '7'], frequency: 493.88, number: '7' },
        { name: 'C1', keys: ['K', '8'], frequency: 523.25, number: "1'" }
    ],

    /**
     * 简谱数据库
     * 存储所有预置的简谱
     */
    sheetMusicDB: {
        '小星星': {
            title: '小星星',
            notes: "1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - | 5 5 4 4 | 3 3 2 - | 5 5 4 4 | 3 3 2 - | 1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 -"
        },
        '欢乐颂': {
            title: '欢乐颂',
            notes: "3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 3·2 2 - | 3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2·1 1 - | 2 2 3 1 | 2 3·4 3 1 | 2 3·4 3 2 | 1 2 5 - | 3 3 4 5 | 5 4 3 2 | 1 1 2 3 | 2·1 1 -"
        },
        '生日歌': {
            title: '祝你生日快乐',
            notes: "5 5 6 5 1' 7 | 5 5 6 5 2' 1' | 5 5 5' 3' 1' 7 6 | 4' 4' 3' 1' 2' 1'"
        },
        '两只老虎': {
            title: '两只老虎',
            notes: '1 2 3 1 | 1 2 3 1 | 3 4 5 - | 3 4 5 - | 5 6 5 4 3 1 | 5 6 5 4 3 1 | 1 5 1 - | 1 5 1 -'
        }
    },

    /**
     * 音频配置
     */
    audio: {
        oscillatorType: 'sine',
        initialGain: 0,
        peakGain: 0.3,
        attackTime: 0.05,
        sustainTime: 0.5,
        releaseTime: 0.1
    },

    /**
     * 播放配置
     */
    playback: {
        noteInterval: 400,
        noteReleaseDelay: 300,
        noteDisplayHideDelay: 300
    },

    /**
     * 动画配置
     */
    animation: {
        noteDisplayTransform: 'translate(-50%, -10px)',
        noteDisplayResetTransform: 'translate(-50%, 0)'
    }
};

/**
 * DOM元素选择器配置
 * 集中管理所有DOM选择器，便于统一修改
 */
const DOMSelectors = {
    keyboard: '#keyboard',
    noteDisplay: '#note-display',
    noteName: '#note-name',
    sheetSearch: '#sheet-search',
    searchBtn: '#search-btn',
    searchBtn1: '#search-btn-1',
    sheetTitle: '#sheet-title',
    sheetContent: '#sheet-content',
    playSheetBtn: '#play-sheet',
    stopSheetBtn: '#stop-sheet',
    popularSheets: '.popular-sheet'
};
