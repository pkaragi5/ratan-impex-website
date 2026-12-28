export interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface MorphNodeSnapshot {
  id: string;
  productId: string | null;
  rect: RectBox;
  radius: string;
  bgColor: string;
  bgImage: string;
  borderColor: string;
  borderWidth: string;
  color: string;
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  lineHeight: string;
  letterSpacing: string;
  fontStyle: string;
  textAlign: string;
  textTransform: string;
  textContent: string;
  lines: string[];
  imgSrc: string | null;
  imgAlt: string;
  imgObjectFit: string;
  imgRect: RectBox | null;
  canvasDataUrl: string | null;
}

export type MorphSnapshotMap = Record<string, MorphNodeSnapshot>;

export interface FrozenOutgoingCapture {
  snapshots: MorphSnapshotMap;
  cloneRoot: HTMLElement | null;
  mainTopOffset: number;
  viewportWidth: number;
  viewportHeight: number;
  scrollY: number;
}

function toRectBox(domRect: DOMRect): RectBox {
  return {
    left: domRect.left,
    top: domRect.top,
    width: domRect.width,
    height: domRect.height,
  };
}

/**
 * Measures all `[data-morph-id]` nodes inside `rootEl` using live `getBoundingClientRect()`.
 * Filters out CSS-hidden nodes (width === 0 or height === 0).
 */
export function measureMorphNodes(rootEl: HTMLElement): MorphSnapshotMap {
  const map: MorphSnapshotMap = {};
  const nodes = rootEl.querySelectorAll<HTMLElement>('[data-morph-id]');

  const vh = window.innerHeight || 900;

  nodes.forEach((node) => {
    const id = node.dataset.morphId;
    if (!id) return;

    const domRect = node.getBoundingClientRect();
    if (domRect.width < 1 || domRect.height < 1) return;
    if (domRect.bottom < -40 || domRect.top > vh + 260) return;

    const style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return;

    // Skip elements inside faded-out layers (e.g. Hero typography after scrolling down to Hanging Gallery)
    let cur: HTMLElement | null = node;
    while (cur && cur !== rootEl) {
      const curStyle = cur === node ? style : window.getComputedStyle(cur);
      if (
        curStyle.display === 'none' ||
        curStyle.visibility === 'hidden' ||
        parseFloat(curStyle.opacity || '1') < 0.08
      ) {
        return;
      }
      cur = cur.parentElement;
    }

    const imgEl = node.matches('img')
      ? (node as HTMLImageElement)
      : node.querySelector<HTMLImageElement>('img');
    const canvasEl = node.querySelector<HTMLCanvasElement>('canvas');

    let imgSrc: string | null = null;
    let imgRect: RectBox | null = null;
    let imgObjectFit = 'contain';
    let imgAlt = '';

    if (imgEl) {
      imgSrc = imgEl.currentSrc || imgEl.getAttribute('src') || null;
      imgAlt = imgEl.alt || '';
      const iRect = imgEl.getBoundingClientRect();
      if (iRect.width > 0 && iRect.height > 0) {
        imgRect = toRectBox(iRect);
      }
      imgObjectFit = window.getComputedStyle(imgEl).objectFit || 'contain';
    }

    let canvasDataUrl: string | null = null;
    if (canvasEl && canvasEl.width > 0 && canvasEl.height > 0) {
      try {
        canvasDataUrl = canvasEl.toDataURL('image/png');
      } catch {
        canvasDataUrl = null;
      }
    }

    const blockChildren = Array.from(node.children).filter(
      (c): c is HTMLElement => c instanceof HTMLElement,
    );
    const lines =
      blockChildren.length > 1
        ? blockChildren
            .map((c) => (c.innerText || c.textContent || '').trim())
            .filter(Boolean)
        : [];

    map[id] = {
      id,
      productId: node.dataset.morphProductId || null,
      rect: toRectBox(domRect),
      radius: style.borderRadius || '0px',
      bgColor: style.backgroundColor || 'transparent',
      bgImage: style.backgroundImage || 'none',
      borderColor:
        parseFloat(style.borderTopWidth || style.borderWidth || '0') > 0
          ? style.borderColor || 'transparent'
          : 'transparent',
      borderWidth: style.borderWidth || '0px',
      color: style.color || '#231510',
      fontFamily: style.fontFamily || 'inherit',
      fontSize: style.fontSize || '16px',
      fontWeight: style.fontWeight || '400',
      lineHeight: style.lineHeight || '1.2',
      letterSpacing: style.letterSpacing || '0px',
      fontStyle: style.fontStyle || 'normal',
      textAlign: style.textAlign || 'left',
      textTransform: style.textTransform || 'none',
      textContent: (node.innerText || node.textContent || '').trim(),
      lines,
      imgSrc,
      imgAlt,
      imgObjectFit,
      imgRect,
      canvasDataUrl,
    };
  });

  return map;
}

/**
 * Synchronously captures live outgoing snapshots AND a visually exact frozen clone of `mainEl`
 * BEFORE scroll reset or destination mount. Guarantees zero ScrollTrigger snap or flicker.
 */
export function captureFrozenOutgoingPage(mainEl: HTMLElement): FrozenOutgoingCapture {
  const snapshots = measureMorphNodes(mainEl);
  const mainRect = mainEl.getBoundingClientRect();

  // Capture sticky elements' exact viewport positions + live canvas bitmaps before cloning
  const liveStickies: { index: number; rect: RectBox }[] = [];
  const allLiveEls = Array.from(mainEl.querySelectorAll<HTMLElement>('*'));
  allLiveEls.forEach((el, idx) => {
    const pos = window.getComputedStyle(el).position;
    if (pos === 'sticky' || pos === 'fixed') {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        liveStickies.push({ index: idx, rect: toRectBox(r) });
      }
    }
  });

  const liveCanvases = Array.from(mainEl.querySelectorAll<HTMLCanvasElement>('canvas'));
  const canvasDataUrls = liveCanvases.map((c) => {
    try {
      return c.width > 0 && c.height > 0 ? c.toDataURL('image/png') : null;
    } catch {
      return null;
    }
  });

  const cloneRoot = mainEl.cloneNode(true) as HTMLElement;
  cloneRoot.removeAttribute('id');
  cloneRoot.setAttribute('aria-hidden', 'true');
  cloneRoot.style.pointerEvents = 'none';
  cloneRoot.style.transform = 'none';
  cloneRoot.style.opacity = '1';
  cloneRoot.querySelector('[aria-label="Ratan Impex Opening Title"]')?.remove();

  const clonedAllEls = Array.from(cloneRoot.querySelectorAll<HTMLElement>('*'));

  // Pin cloned sticky layers to exact captured screen coords so mid-scroll hero/banners never jump
  for (const stickyInfo of liveStickies) {
    const target = clonedAllEls[stickyInfo.index];
    if (target) {
      target.style.position = 'fixed';
      target.style.top = `${stickyInfo.rect.top}px`;
      target.style.left = `${stickyInfo.rect.left}px`;
      target.style.width = `${stickyInfo.rect.width}px`;
      target.style.height = `${stickyInfo.rect.height}px`;
      target.style.marginTop = '0px';
    }
  }

  // Replace cloned canvases (blank after cloneNode) with crisp captured bitmaps
  const clonedCanvases = Array.from(cloneRoot.querySelectorAll<HTMLCanvasElement>('canvas'));
  clonedCanvases.forEach((clonedCanvas, idx) => {
    const url = canvasDataUrls[idx];
    if (!url || !clonedCanvas.parentNode) return;
    const replacement = document.createElement('img');
    replacement.src = url;
    replacement.alt = '';
    replacement.className = clonedCanvas.className;
    replacement.style.cssText = clonedCanvas.style.cssText;
    replacement.style.width = `${clonedCanvas.clientWidth || clonedCanvas.width}px`;
    replacement.style.height = `${clonedCanvas.clientHeight || clonedCanvas.height}px`;
    replacement.style.display = 'block';
    clonedCanvas.parentNode.replaceChild(replacement, clonedCanvas);
  });

  // Strip duplicate IDs and disable focus inside visual snapshot clone
  clonedAllEls.forEach((el) => {
    if (el.id) el.removeAttribute('id');
    if (el.tagName === 'A' || el.tagName === 'BUTTON' || el.tagName === 'INPUT') {
      el.setAttribute('tabindex', '-1');
    }
  });

  return {
    snapshots,
    cloneRoot,
    mainTopOffset: mainRect.top,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    scrollY: window.scrollY,
  };
}
