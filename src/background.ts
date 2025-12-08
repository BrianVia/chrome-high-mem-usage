import type { MemoryUpdateMessage } from './types';

// Background service worker for badge updates

chrome.runtime.onMessage.addListener((message: MemoryUpdateMessage, sender) => {
  if (message.type === 'memoryUpdate' && sender.tab?.id) {
    const usedMB = Math.round(message.data.usedJSHeapSize / (1024 * 1024));
    const threshold = 1024; // 1GB in MB

    // Update badge
    const badgeText =
      usedMB >= 1000 ? (usedMB / 1024).toFixed(1) + 'G' : usedMB + 'M';

    chrome.action.setBadgeText({
      text: badgeText,
      tabId: sender.tab.id,
    });

    // Red if over threshold, green otherwise
    const badgeColor = usedMB >= threshold ? '#ff4444' : '#4CAF50';
    chrome.action.setBadgeBackgroundColor({
      color: badgeColor,
      tabId: sender.tab.id,
    });
  }
});
