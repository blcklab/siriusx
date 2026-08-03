import { createSky } from "../core/sky.js";
import { renderSkyFrame, resizeCanvasBackingStore, type RenderedStarPoint } from "./render.js";
import type { SkyProjection } from "./projection.js";
import type { CanvasSize, CanvasSkyController, CanvasSkyOptions } from "./types.js";

interface CanvasTarget {
  readonly canvas: HTMLCanvasElement;
  readonly host: HTMLElement;
  restore(): void;
}

function isCanvas(element: HTMLElement): element is HTMLCanvasElement {
  return element.tagName.toLowerCase() === "canvas" && "getContext" in element;
}

function prepareTarget(container: HTMLElement | HTMLCanvasElement): CanvasTarget {
  if (isCanvas(container)) {
    const aria = container.getAttribute("aria-hidden");
    const marker = container.getAttribute("data-siriusx");
    container.setAttribute("aria-hidden", "true");
    container.setAttribute("data-siriusx", "sky");
    return {
      canvas: container,
      host: container,
      restore(): void {
        aria === null ? container.removeAttribute("aria-hidden") : container.setAttribute("aria-hidden", aria);
        marker === null ? container.removeAttribute("data-siriusx") : container.setAttribute("data-siriusx", marker);
      },
    };
  }
  const document = container.ownerDocument;
  const window = document.defaultView;
  const canvas = document.createElement("canvas");
  const previousPosition = container.style.position;
  const changedPosition = window?.getComputedStyle(container).position === "static";
  if (changedPosition) container.style.position = "relative";
  canvas.setAttribute("aria-hidden", "true");
  canvas.setAttribute("data-siriusx", "sky");
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";
  canvas.style.pointerEvents = "none";
  container.prepend(canvas);
  return {
    canvas,
    host: container,
    restore(): void {
      canvas.remove();
      if (changedPosition) container.style.position = previousPosition;
    },
  };
}

export function createCanvasSky(
  container: HTMLElement | HTMLCanvasElement,
  options: CanvasSkyOptions,
): CanvasSkyController {
  const target = prepareTarget(container);
  const document = target.canvas.ownerDocument;
  const window = document.defaultView;
  if (window === null) {
    target.restore();
    throw new Error("SiriusX Canvas requires a browser document.");
  }
  const context = target.canvas.getContext("2d");
  if (context === null) {
    target.restore();
    throw new Error("SiriusX could not acquire a 2D Canvas context.");
  }
  const browserWindow: Window = window;
  const drawingContext: CanvasRenderingContext2D = context;
  const resolveDate = (): Date => {
    const value = typeof options.date === "function" ? options.date() : options.date ?? new Date();
    return new Date(value.getTime());
  };
  const sky = createSky({
    catalog: options.catalog,
    observer: options.observer,
    date: resolveDate(),
    ...(options.magnitudeLimit === undefined ? {} : { magnitudeLimit: options.magnitudeLimit }),
    horizonLimitDegrees: 0,
    ...(options.dut1Seconds === undefined ? {} : { dut1Seconds: options.dut1Seconds }),
    ...(options.ttMinusUtcSeconds === undefined ? {} : { ttMinusUtcSeconds: options.ttMinusUtcSeconds }),
    ...(options.applyProperMotion === undefined ? {} : { applyProperMotion: options.applyProperMotion }),
    ...(options.applyPrecession === undefined ? {} : { applyPrecession: options.applyPrecession }),
    ...(options.applyRefraction === undefined ? {} : { applyRefraction: options.applyRefraction }),
    ...(options.atmosphere === undefined ? {} : { atmosphere: options.atmosphere }),
  });
  const maxDpr = Math.max(1, options.maxDpr ?? 2);
  const intervalMs = Math.max(250, Math.floor(options.updateIntervalMs ?? 1_000));
  let size: CanvasSize = { width: 0, height: 0, dpr: 1 };
  let timer: number | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let windowResizeAttached = false;
  let destroyed = false;
  let rendered: readonly RenderedStarPoint[] = [];
  let view: { rotationDegrees?: number; zoom?: number; projection?: SkyProjection } = {
    ...(options.rotationDegrees === undefined ? {} : { rotationDegrees: options.rotationDegrees }),
    ...(options.zoom === undefined ? {} : { zoom: options.zoom }),
    ...(options.projection === undefined ? {} : { projection: options.projection }),
  };

  function measure(): CanvasSize {
    const rectangle = target.canvas === target.host
      ? target.canvas.getBoundingClientRect()
      : target.host.getBoundingClientRect();
    return {
      width: Math.max(0, rectangle.width),
      height: Math.max(0, rectangle.height),
      dpr: Math.min(maxDpr, Math.max(1, browserWindow.devicePixelRatio || 1)),
    };
  }

  function render(date?: Date): void {
    if (destroyed) return;
    sky.setDate(date ?? resolveDate());
    rendered = renderSkyFrame(drawingContext, sky.getFrame(), size, { ...options, ...view });
  }

  function resize(): void {
    if (destroyed) return;
    size = measure();
    resizeCanvasBackingStore(target.canvas, size);
    render();
  }

  function start(): void {
    if (destroyed || timer !== null) return;
    timer = browserWindow.setInterval(() => render(), intervalMs);
  }

  function stop(): void {
    if (timer === null) return;
    browserWindow.clearInterval(timer);
    timer = null;
  }

  if (options.autoResize ?? true) {
    const ResizeObserverConstructor = (browserWindow as Window & { ResizeObserver?: typeof ResizeObserver }).ResizeObserver;
    if (ResizeObserverConstructor !== undefined) {
      resizeObserver = new ResizeObserverConstructor(resize);
      resizeObserver.observe(target.host);
    } else {
      browserWindow.addEventListener("resize", resize);
      windowResizeAttached = true;
    }
  }
  resize();

  return {
    canvas: target.canvas,
    sky,
    get destroyed(): boolean { return destroyed; },
    render,
    resize,
    start,
    stop,
    hitTest(x: number, y: number, radiusPixels = 8) {
      let best: { star: RenderedStarPoint["star"]; point: RenderedStarPoint["point"]; distancePixels: number } | undefined;
      for (const item of rendered) {
        const distancePixels = Math.hypot(item.point.x - x, item.point.y - y);
        if (distancePixels <= radiusPixels && (best === undefined || distancePixels < best.distancePixels)) best = { ...item, distancePixels };
      }
      return best;
    },
    setView(nextView) {
      view = { ...view, ...nextView };
      render();
    },
    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      stop();
      resizeObserver?.disconnect();
      if (windowResizeAttached) browserWindow.removeEventListener("resize", resize);
      sky.destroy();
      target.restore();
    },
  };
}
