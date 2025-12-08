import type { MemoryInfo } from './types';

const MEMORY_THRESHOLD = 1 * 1024 * 1024 * 1024; // 1GB

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) {
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
  }
  if (bytes >= 1024 * 1024) {
    return (bytes / (1024 * 1024)).toFixed(0) + ' MB';
  }
  return (bytes / 1024).toFixed(0) + ' KB';
}

function renderMemoryInfo(memory: MemoryInfo): void {
  const content = document.getElementById('content');
  if (!content) return;

  const isOverThreshold = memory.usedJSHeapSize > MEMORY_THRESHOLD;
  const usagePercent = (
    (memory.usedJSHeapSize / memory.jsHeapSizeLimit) *
    100
  ).toFixed(1);

  content.innerHTML = `
    <div class="memory-card">
      <div class="memory-value">${formatBytes(memory.usedJSHeapSize)}</div>
      <div class="memory-label">Used JS Heap</div>
    </div>

    <div class="stats">
      <div class="stat-item">
        <div class="stat-value">${formatBytes(memory.totalJSHeapSize)}</div>
        <div class="stat-label">Total Allocated</div>
      </div>
      <div class="stat-item">
        <div class="stat-value">${usagePercent}%</div>
        <div class="stat-label">Of Heap Limit</div>
      </div>
    </div>

    <div class="status ${isOverThreshold ? 'warning' : 'ok'}">
      <span class="status-dot"></span>
      ${
        isOverThreshold
          ? `High memory usage! Exceeds ${formatBytes(MEMORY_THRESHOLD)} threshold`
          : 'Memory usage is within normal range'
      }
    </div>
  `;
}

function renderNotAvailable(): void {
  const content = document.getElementById('content');
  if (!content) return;

  content.innerHTML = `
    <div class="not-available">
      <p>⚠️ Memory API not available</p>
      <p style="margin-top: 8px; font-size: 12px; opacity: 0.7;">
        This page may not support the Performance Memory API.
        Try a different page or check if the site uses HTTPS.
      </p>
    </div>
  `;
}

async function getMemoryInfo(): Promise<void> {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (!tab?.id) {
      renderNotAvailable();
      return;
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        if (performance.memory) {
          return {
            usedJSHeapSize: performance.memory.usedJSHeapSize,
            totalJSHeapSize: performance.memory.totalJSHeapSize,
            jsHeapSizeLimit: performance.memory.jsHeapSizeLimit,
          };
        }
        return null;
      },
    });

    if (results?.[0]?.result) {
      renderMemoryInfo(results[0].result as MemoryInfo);
    } else {
      renderNotAvailable();
    }
  } catch (error) {
    console.error('Error getting memory info:', error);
    renderNotAvailable();
  }
}

// Initial load
getMemoryInfo();

// Refresh every 2 seconds while popup is open
setInterval(getMemoryInfo, 2000);
