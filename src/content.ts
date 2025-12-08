import type { MemoryUpdateMessage } from './types';

// Memory threshold in bytes (1GB)
const MEMORY_THRESHOLD = 1 * 1024 * 1024 * 1024;
const CHECK_INTERVAL = 5000; // Check every 5 seconds

let alertElement: HTMLDivElement | null = null;
let isAlertVisible = false;

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) {
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + 'GB';
  }
  if (bytes >= 1024 * 1024) {
    return (bytes / (1024 * 1024)).toFixed(2) + 'MB';
  }
  return (bytes / 1024).toFixed(2) + 'KB';
}

function createAlertElement(): HTMLDivElement {
  const alert = document.createElement('div');
  alert.id = 'memory-usage-alert';
  alert.innerHTML = `
    <span class="warning-icon">⚠</span>
    <span class="message"></span>
    <button class="close-btn">×</button>
  `;

  const style = document.createElement('style');
  style.textContent = `
    #memory-usage-alert {
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      background: linear-gradient(135deg, #ff4444 0%, #cc0000 100%);
      color: white;
      padding: 12px 20px;
      border-radius: 12px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 10px;
      z-index: 2147483647;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
      animation: slideDown 0.3s ease-out;
      user-select: none;
    }

    #memory-usage-alert.hidden {
      display: none;
    }

    @keyframes slideDown {
      from {
        transform: translateX(-50%) translateY(-100%);
        opacity: 0;
      }
      to {
        transform: translateX(-50%) translateY(0);
        opacity: 1;
      }
    }

    #memory-usage-alert .warning-icon {
      font-size: 18px;
    }

    #memory-usage-alert .close-btn {
      background: rgba(255, 255, 255, 0.2);
      border: none;
      color: white;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 16px;
      line-height: 1;
      margin-left: 8px;
      transition: background 0.2s;
    }

    #memory-usage-alert .close-btn:hover {
      background: rgba(255, 255, 255, 0.3);
    }
  `;

  document.head.appendChild(style);
  document.body.appendChild(alert);

  alert.querySelector('.close-btn')?.addEventListener('click', () => {
    hideAlert();
  });

  return alert;
}

function showAlert(usedMemory: number): void {
  if (!alertElement) {
    alertElement = createAlertElement();
  }

  const formattedMemory = formatBytes(usedMemory);
  const threshold = formatBytes(MEMORY_THRESHOLD);
  const messageEl = alertElement.querySelector('.message');
  if (messageEl) {
    messageEl.textContent = `Memory usage: ${formattedMemory} (exceeds ${threshold})`;
  }

  alertElement.classList.remove('hidden');
  isAlertVisible = true;
}

function hideAlert(): void {
  if (alertElement) {
    alertElement.classList.add('hidden');
    isAlertVisible = false;
  }
}

function checkMemory(): void {
  // Note: performance.memory is Chrome-specific and requires the page to be served over HTTPS
  // or localhost, and may require enabling via chrome://flags
  if (!performance.memory) {
    console.log('[Memory Alert] performance.memory not available');
    return;
  }

  const memory = performance.memory;
  const usedMemory = memory.usedJSHeapSize;

  // Send to background for badge update
  const message: MemoryUpdateMessage = {
    type: 'memoryUpdate',
    data: {
      usedJSHeapSize: memory.usedJSHeapSize,
      totalJSHeapSize: memory.totalJSHeapSize,
      jsHeapSizeLimit: memory.jsHeapSizeLimit,
    },
  };
  chrome.runtime.sendMessage(message);

  if (usedMemory > MEMORY_THRESHOLD) {
    showAlert(usedMemory);
  } else if (isAlertVisible) {
    hideAlert();
  }
}

// Initial check
checkMemory();

// Periodic checks
setInterval(checkMemory, CHECK_INTERVAL);
