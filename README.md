# High Memory Usage Alert

A Chrome extension that monitors JavaScript heap memory usage on web pages and alerts you when a page exceeds a configurable threshold (default: 1GB).

High memory usage is often an indicator of performance issues like memory leaks.

## Features

- **Real-time monitoring**: Checks memory usage every 5 seconds
- **Visual alert**: Shows a prominent red banner when memory exceeds threshold
- **Badge indicator**: Shows current memory usage on the extension icon
- **Popup dashboard**: View detailed memory stats at any time

## Development

```bash
# Install dependencies
bun install

# Build for production
bun run build

# Watch mode for development
bun run dev
```

## Installation

1. Clone or download this repository
2. Run `bun install && bun run build`
3. Open Chrome and go to `chrome://extensions/`
4. Enable "Developer mode" (toggle in top right)
5. Click "Load unpacked" and select the `dist` folder
6. The extension will now be active on all pages

## How it works

The extension uses `window.performance.memory` (Chrome-specific API) to monitor:

- **usedJSHeapSize**: Currently used JS heap memory
- **totalJSHeapSize**: Total allocated JS heap
- **jsHeapSizeLimit**: Maximum heap size limit

When `usedJSHeapSize` exceeds 1GB, a warning banner appears at the top of the page.

## Note

`performance.memory` is a non-standard Chrome API. It may require:
- HTTPS or localhost
- Chrome flags enabled in some cases

## Screenshots

The extension shows a red alert banner when memory exceeds the threshold:

```
⚠ Memory usage: 1.07GB (exceeds 1GB)
```

## Customization

To change the threshold, edit `src/content.ts` and `src/popup.ts`:

```typescript
const MEMORY_THRESHOLD = 1 * 1024 * 1024 * 1024; // 1GB
```

## License

MIT
