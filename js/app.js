/**
 * 应用主入口
 * 整合所有模块，初始化应用
 */

document.addEventListener('DOMContentLoaded', () => {
    try {
        uiManager.init();
        sheetPlayer.init();
        uiManager.displaySheetMusic(AppConfig.sheetMusicDB['小星星']);
        console.log('🎹 简易钢琴键盘应用初始化成功');
    } catch (error) {
        console.error('应用初始化失败:', error);
    }
});

window.addEventListener('beforeunload', () => {
    sheetPlayer.stopPlayback();
    audioManager.cleanup();
});
