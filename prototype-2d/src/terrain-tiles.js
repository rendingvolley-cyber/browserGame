// 512U Terrain Tile Cache with Padding & LRU Eviction (supports future 3840x2160+ maps)
(function (global) {
  const TILE_U = 512;
  const PAD_U = 8;

  function defaultCreateCanvas() {
    return document.createElement("canvas");
  }

  /**
   * Create a 512 U terrain tile cache manager with PAD_U neighbor padding and LRU eviction.
   * @param {HTMLCanvasElement|Function} source Full terrain canvas or per-tile generator function.
   * @param {number} worldW World width in U.
   * @param {number} worldH World height in U.
   * @param {object} [options]
   */
  function createManager(source, worldW, worldH, options = {}) {
    const tileSizeU = options.tileSizeU || TILE_U;
    const padU = options.padU ?? PAD_U;
    const density = options.density || 1.5;
    const maxTiles = Math.max(1, options.maxTiles || 20);
    const createCanvas = options.createCanvas || defaultCreateCanvas;

    const gridCols = Math.ceil(worldW / tileSizeU);
    const gridRows = Math.ceil(worldH / tileSizeU);
    const cache = new Map();
    let evictions = 0;

    function releaseEntry(entry) {
      if (entry && entry.canvas) {
        entry.canvas.width = 0;
        entry.canvas.height = 0;
      }
    }

    function buildTile(tx, ty) {
      const u0 = tx * tileSizeU;
      const v0 = ty * tileSizeU;
      const u1 = Math.min(worldW, u0 + tileSizeU);
      const v1 = Math.min(worldH, v0 + tileSizeU);
      const wU = u1 - u0;
      const hU = v1 - v0;

      const padLeft = Math.min(padU, u0);
      const padTop = Math.min(padU, v0);
      const padRight = Math.min(padU, worldW - u1);
      const padBottom = Math.min(padU, worldH - v1);

      const srcU0 = u0 - padLeft;
      const srcV0 = v0 - padTop;
      const srcWU = wU + padLeft + padRight;
      const srcHU = hU + padTop + padBottom;

      const innerSx = Math.round(padLeft * density);
      const innerSy = Math.round(padTop * density);
      const innerSw = Math.round(wU * density);
      const innerSh = Math.round(hU * density);

      let canvas;
      if (typeof source === "function") {
        canvas = source({
          tx, ty, u0, v0, wU, hU,
          srcU0, srcV0, srcWU, srcHU,
          padLeft, padTop, padRight, padBottom,
          padU, density, tileSizeU, createCanvas,
        });
      } else {
        canvas = createCanvas();
        const cw = Math.max(1, Math.round(srcWU * density));
        const ch = Math.max(1, Math.round(srcHU * density));
        canvas.width = cw;
        canvas.height = ch;
        const tg = canvas.getContext("2d");
        const srcScaleX = source.width / worldW;
        const srcScaleY = source.height / worldH;
        tg.drawImage(
          source,
          srcU0 * srcScaleX,
          srcV0 * srcScaleY,
          srcWU * srcScaleX,
          srcHU * srcScaleY,
          0,
          0,
          cw,
          ch
        );
      }

      return {
        tx, ty,
        u0, v0, wU, hU,
        innerSx, innerSy, innerSw, innerSh,
        canvas,
      };
    }

    function getTile(tx, ty) {
      if (tx < 0 || ty < 0 || tx >= gridCols || ty >= gridRows) return null;
      const key = `${tx},${ty}`;
      if (cache.has(key)) {
        const entry = cache.get(key);
        cache.delete(key);
        cache.set(key, entry);
        return entry;
      }

      while (cache.size >= maxTiles) {
        const oldestKey = cache.keys().next().value;
        const oldest = cache.get(oldestKey);
        cache.delete(oldestKey);
        releaseEntry(oldest);
        evictions++;
      }

      const entry = buildTile(tx, ty);
      cache.set(key, entry);
      return entry;
    }

    function drawVisible(ctx, viewX, viewY, viewW, viewH) {
      const x0 = Math.max(0, viewX);
      const y0 = Math.max(0, viewY);
      const x1 = Math.min(worldW, viewX + viewW);
      const y1 = Math.min(worldH, viewY + viewH);
      if (x1 <= x0 || y1 <= y0) return;

      const txMin = Math.max(0, Math.floor(x0 / tileSizeU));
      const txMax = Math.min(gridCols - 1, Math.floor((x1 - 1e-6) / tileSizeU));
      const tyMin = Math.max(0, Math.floor(y0 / tileSizeU));
      const tyMax = Math.min(gridRows - 1, Math.floor((y1 - 1e-6) / tileSizeU));

      for (let ty = tyMin; ty <= tyMax; ty++) {
        for (let tx = txMin; tx <= txMax; tx++) {
          const tile = getTile(tx, ty);
          if (!tile || !tile.canvas) continue;
          ctx.drawImage(
            tile.canvas,
            tile.innerSx,
            tile.innerSy,
            tile.innerSw,
            tile.innerSh,
            tile.u0,
            tile.v0,
            tile.wU,
            tile.hU
          );
        }
      }
    }

    function getStats() {
      return {
        cachedCount: cache.size,
        maxTiles,
        tileSizeU,
        padU,
        density,
        gridCols,
        gridRows,
        evictions,
      };
    }

    function clear() {
      for (const entry of cache.values()) {
        releaseEntry(entry);
      }
      cache.clear();
    }

    return {
      getTile,
      drawVisible,
      getStats,
      clear,
    };
  }

  global.TERRAIN_TILES = {
    TILE_U,
    PAD_U,
    createManager,
  };
})(typeof window !== "undefined" ? window : globalThis);
