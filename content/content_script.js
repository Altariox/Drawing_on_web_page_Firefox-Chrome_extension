(() => {
  if (window.__WAWT_DRAW_V2__) return;
  window.__WAWT_DRAW_V2__ = true;

  const state = {
    drawEnabled: false,
    eraser: false,
    color: "#ff3b30",
    size: 4,
    pointerDown: false,
    lastX: 0,
    lastY: 0
  };

  let rootHost;
  let root;
  let panel;
  let canvas;
  let ctx;
  let lastUrl = "";

  boot();

  function boot() {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot, { once: true });
      return;
    }

    mountUi();
    mountCanvas();
    bindUiEvents();
    applyDrawMode();
    observeRemoval();
    observeUrlChanges();
  }

  function mountUi() {
    rootHost = document.createElement("div");
    rootHost.id = "wawt-draw-root";
    rootHost.style.cssText = [
      "all: initial",
      "position: fixed",
      "right: 0",
      "bottom: 0",
      "z-index: 2147483647",
      "font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    ].join(";");

    root = rootHost.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        .toggle {
          position: fixed;
          right: 16px;
          bottom: 16px;
          border: 1px solid rgba(255,255,255,.25);
          border-radius: 999px;
          background: rgba(20,20,25,.95);
          color: #fff;
          padding: 10px 14px;
          font: 600 13px/1.2 system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
          cursor: pointer;
        }
        .panel {
          position: fixed;
          top: 0;
          right: 0;
          width: 320px;
          height: 100vh;
          transform: translateX(100%);
          transition: transform .2s ease;
          background: rgba(12,12,16,.98);
          color: #fff;
          border-left: 1px solid rgba(255,255,255,.18);
          box-shadow: -8px 0 24px rgba(0,0,0,.32);
          display: grid;
          grid-template-rows: auto 1fr;
        }
        .panel.open { transform: translateX(0); }
        .head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px;
          border-bottom: 1px solid rgba(255,255,255,.14);
          font: 700 14px/1.2 system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
        }
        .close {
          width: 30px;
          height: 30px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,.2);
          background: rgba(255,255,255,.08);
          color: #fff;
          cursor: pointer;
          font-size: 16px;
        }
        .body {
          display: grid;
          gap: 12px;
          padding: 14px;
          font: 500 13px/1.35 system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
          align-content: start;
        }
        .field { display: grid; gap: 6px; }
        .field input[type="color"],
        .field input[type="range"],
        .body button {
          width: 100%;
        }
        .body button {
          border: 1px solid rgba(255,255,255,.2);
          border-radius: 8px;
          background: rgba(255,255,255,.08);
          color: #fff;
          padding: 8px;
          cursor: pointer;
        }
        .switch {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .switch .track {
          position: relative;
          width: 46px;
          height: 24px;
          flex: 0 0 auto;
        }
        .switch input {
          position: absolute;
          inset: 0;
          opacity: 0;
          margin: 0;
          cursor: pointer;
        }
        .switch .slider {
          position: absolute;
          inset: 0;
          border-radius: 999px;
          background: rgba(255,255,255,.2);
          transition: background .2s ease;
        }
        .switch .slider::after {
          content: "";
          position: absolute;
          left: 3px;
          top: 3px;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #fff;
          transition: transform .2s ease;
        }
        .switch input:checked + .slider {
          background: rgba(38,189,103,.95);
        }
        .switch input:checked + .slider::after {
          transform: translateX(22px);
        }
      </style>

      <button id="toggle" class="toggle" type="button">✏️ Brouillon</button>
      <aside id="panel" class="panel">
        <div class="head">
          <span>Brouillon</span>
          <button id="close" class="close" type="button" aria-label="Fermer">✕</button>
        </div>
        <div class="body">
          <label class="switch">
            <span>Mode dessin</span>
            <span class="track">
              <input id="drawEnabled" type="checkbox" />
              <span class="slider" aria-hidden="true"></span>
            </span>
          </label>

          <label class="field">
            <span>Couleur</span>
            <input id="brushColor" type="color" value="#ff3b30" />
          </label>

          <label class="field">
            <span>Taille</span>
            <input id="brushSize" type="range" min="1" max="40" step="1" value="4" />
          </label>

          <button id="eraser" type="button">Gomme : OFF</button>
          <button id="clear" type="button">Effacer tout</button>
        </div>
      </aside>
    `;

    const target = document.body || document.documentElement;
    target.appendChild(rootHost);
    panel = root.getElementById("panel");
  }

  function mountCanvas() {
    canvas = document.createElement("canvas");
    canvas.id = "wawt-draw-canvas-v2";
    canvas.style.cssText = [
      "position: absolute",
      "top: 0",
      "left: 0",
      "z-index: 2147483646",
      "touch-action: none",
      "pointer-events: none",
      "cursor: default"
    ].join(";");

    resizeCanvas();
    ctx = canvas.getContext("2d");
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);

    window.addEventListener("resize", resizeCanvas);

    const target = document.body || document.documentElement;
    target.appendChild(canvas);
  }

  function bindUiEvents() {
    root.getElementById("toggle").addEventListener("click", () => {
      panel.classList.toggle("open");
    });

    root.getElementById("close").addEventListener("click", () => {
      panel.classList.remove("open");
    });

    root.getElementById("drawEnabled").addEventListener("change", (event) => {
      state.drawEnabled = !!event.target.checked;
      applyDrawMode();
    });

    root.getElementById("brushColor").addEventListener("input", (event) => {
      state.color = event.target.value || "#ff3b30";
    });

    root.getElementById("brushSize").addEventListener("input", (event) => {
      const next = Number.parseInt(event.target.value, 10);
      state.size = Number.isFinite(next) ? Math.max(1, Math.min(40, next)) : 4;
    });

    root.getElementById("eraser").addEventListener("click", (event) => {
      state.eraser = !state.eraser;
      event.currentTarget.textContent = `Gomme : ${state.eraser ? "ON" : "OFF"}`;
    });

    root.getElementById("clear").addEventListener("click", () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
  }

  function applyDrawMode() {
    if (!canvas) return;
    canvas.style.pointerEvents = state.drawEnabled ? "auto" : "none";
    canvas.style.cursor = state.drawEnabled ? "crosshair" : "default";
  }

  function resetToMouseMode() {
    state.drawEnabled = false;
    state.eraser = false;
    state.pointerDown = false;
    applyDrawMode();

    if (panel) {
      panel.classList.remove("open");
    }

    const drawEnabledInput = root?.getElementById("drawEnabled");
    if (drawEnabledInput) {
      drawEnabledInput.checked = false;
    }

    const eraserBtn = root?.getElementById("eraser");
    if (eraserBtn) {
      eraserBtn.textContent = "Gomme : OFF";
    }
  }

  function onPointerDown(event) {
    if (!state.drawEnabled || !ctx) return;
    state.pointerDown = true;

    const point = toPagePoint(event);
    state.lastX = point.x;
    state.lastY = point.y;

    draw(point.x, point.y, point.x, point.y);
    canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
    event.stopPropagation();
  }

  function onPointerMove(event) {
    if (!state.pointerDown || !state.drawEnabled || !ctx) return;
    const point = toPagePoint(event);
    draw(state.lastX, state.lastY, point.x, point.y);
    state.lastX = point.x;
    state.lastY = point.y;
    event.preventDefault();
    event.stopPropagation();
  }

  function onPointerUp(event) {
    if (!state.pointerDown) return;
    state.pointerDown = false;
    if (canvas && canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
  }

  function draw(fromX, fromY, toX, toY) {
    ctx.lineWidth = state.size;
    if (state.eraser) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.strokeStyle = "rgba(0,0,0,1)";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = state.color;
    }

    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();
  }

  function toPagePoint(event) {
    return {
      x: event.clientX + window.scrollX,
      y: event.clientY + window.scrollY
    };
  }

  function resizeCanvas() {
    if (!canvas) return;

    const previous = document.createElement("canvas");
    previous.width = canvas.width;
    previous.height = canvas.height;
    if (canvas.width > 0 && canvas.height > 0) {
      const pctx = previous.getContext("2d");
      pctx.drawImage(canvas, 0, 0);
    }

    const doc = document.documentElement;
    const body = document.body;
    const width = Math.max(doc.scrollWidth, doc.clientWidth, body?.scrollWidth || 0);
    const height = Math.max(doc.scrollHeight, doc.clientHeight, body?.scrollHeight || 0);

    canvas.width = Math.max(1, width);
    canvas.height = Math.max(1, height);
    canvas.style.width = `${canvas.width}px`;
    canvas.style.height = `${canvas.height}px`;

    const newCtx = canvas.getContext("2d");
    newCtx.lineCap = "round";
    newCtx.lineJoin = "round";
    newCtx.drawImage(previous, 0, 0);
    ctx = newCtx;
  }

  function observeRemoval() {
    const observer = new MutationObserver(() => {
      if (!rootHost?.isConnected) {
        mountUi();
        bindUiEvents();
      }
      if (!canvas?.isConnected) {
        mountCanvas();
        applyDrawMode();
      }
    });

    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  function observeUrlChanges() {
    lastUrl = location.href;
    setInterval(() => {
      const currentUrl = location.href;
      if (currentUrl !== lastUrl) {
        lastUrl = currentUrl;
        resetToMouseMode();
      }
    }, 500);

    window.addEventListener("popstate", resetToMouseMode);
    window.addEventListener("hashchange", resetToMouseMode);
  }
})();
