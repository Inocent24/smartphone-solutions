"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { buildStage } from "./duo-stage";
import { buildDuo, type Tier } from "./duo-geometry";
import { P, introEase, poseAt, smooth } from "./duo-model";

type Props = {
  /** the tall hero wrapper: the teardown value t runs 0..1 while the sticky hero scrolls through it */
  scrollRef: RefObject<HTMLElement | null>;
  label: string;
  posterSrc: string;
  className?: string;
};

// the part of the scroll range (past the hero) in which the teardown runs: it is fully apart at 80%
const TEARDOWN_SHARE = 0.8;
const TIER_DPR: Record<Tier, number> = { high: 2, mid: 1.75, low: 1.25 };

export default function DuoPhone({ scrollRef, label, posterSrc, className }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const [posterOk, setPosterOk] = useState(true);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    // a fresh canvas per mount: React Strict Mode runs effect, cleanup, effect, and a canvas must never be reused after its renderer is gone
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full";
    canvas.style.opacity = "0";
    host.appendChild(canvas);
    const show = (on: boolean) => {
      canvas.style.opacity = on ? "1" : "0";
      setStatus(on ? "ready" : "loading");
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let tier: Tier = coarse || (navigator.hardwareConcurrency ?? 8) <= 4 ? "mid" : "high";

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: true });
      if (!renderer.getContext()) throw new Error("no webgl context");
    } catch {
      canvas.remove();
      queueMicrotask(() => setStatus("fallback"));
      return;
    }
    renderer.setClearColor(0x000000, 0); // transparent over #3A0CA3
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const stage = buildStage(renderer);
    const scene = stage.scene;
    const camera = new THREE.PerspectiveCamera(14, 1.7, 300, 1500); // long focal length: mild perspective
    let halfW: number = P.view.spanOpen;
    let halfH = 74;
    let lookY = -2;

    const duo = buildDuo(tier, renderer.capabilities.getMaxAnisotropy());
    scene.add(duo.root);

    // ---- state: everything below is a function of (intro time, scroll t, pointer)
    let visible = true;
    let raf = 0;
    let introStart = -1; // set after the first frame is on screen
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let last = 0;
    let slowFrames = 0;
    let frames = 0;
    let dead = false;

    const scrollT = () => {
      const el = scrollRef.current;
      if (!el) return 0;
      const r = el.getBoundingClientRect();
      const range = Math.max(1, r.height - window.innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / range));
      return Math.min(1, p / TEARDOWN_SHARE);
    };

    const fit = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, TIER_DPR[tier]));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      frame3d();
    };

    // the camera distance follows the pose: tight on the open phone, wider once the layers fan out
    const frame3d = () => {
      const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const dist = Math.max(halfH / tanV, halfW / (tanV * camera.aspect));
      camera.position.set(0, 0, dist);
      camera.lookAt(0, lookY, 0);
      camera.updateProjectionMatrix();
    };

    const introValue = (now: number) => {
      if (reduced) return 1;
      if (introStart < 0) return 0;
      return introEase((now - introStart) / 1000);
    };

    const draw = (now: number) => {
      const s = introValue(now) + scrollT();
      const pose = poseAt(s);
      if (pose.span !== halfW || pose.halfH !== halfH) {
        halfW = pose.span;
        halfH = pose.halfH;
        lookY = pose.lookY;
        frame3d();
      }
      const k = smooth(pose.open);
      pose.yaw += cx * P.view.tiltYaw * k;
      pose.pitch += cy * P.view.tiltPitch * k;
      duo.setPose(pose);
      renderer.render(scene, camera);
      return s;
    };

    const frame = (now: number) => {
      raf = 0;
      if (dead || !visible || document.hidden) return;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const a = 1 - Math.exp(-dt * 6);
      cx += (tx - cx) * a;
      cy += (ty - cy) * a;
      draw(now);
      // adaptive quality: a slow device drops a tier (lower pixel ratio) rather than stuttering
      frames++;
      if (dt > 0.034) slowFrames++;
      if (frames === 40) {
        if (slowFrames > 14 && tier !== "low") {
          tier = tier === "high" ? "mid" : "low";
          fit();
        }
        frames = 0;
        slowFrames = 0;
      }
      const animating = (introStart >= 0 && now - introStart < P.introSeconds * 1000 && !reduced) || Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001;
      if (animating) request();
      else last = 0;
    };
    const request = () => {
      if (!raf && !dead) raf = requestAnimationFrame(frame);
    };

    const onScroll = () => request();
    const onPointer = (e: PointerEvent) => {
      if (reduced) return;
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      request();
    };
    const onVis = () => request();

    const ro = new ResizeObserver(() => {
      fit();
      request();
    });
    ro.observe(host);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) request();
      },
      { rootMargin: "100px" },
    );
    io.observe(host);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    // Safari can really lose a context: keep the poster up meanwhile, and redraw when it is restored
    const onLost = (e: Event) => {
      e.preventDefault();
      show(false);
    };
    const onRestored = () => {
      draw(performance.now());
      show(true);
    };
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);

    fit();
    // Warm every shader program in parallel, then draw frame 0 (the folded phone) before revealing the canvas.
    const ready = (async () => {
      try {
        await renderer.compileAsync(scene, camera);
      } catch {
        /* compile errors surface on the first render */
      }
      if (dead) return;
      draw(performance.now());
      show(true);
      introStart = performance.now();
      request();
    })();
    void ready;

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      duo.dispose();
      stage.dispose();
      renderer.dispose();
      canvas.remove();
    };
  }, [scrollRef]);

  return (
    <div ref={hostRef} className={className} role="img" aria-label={label}>
      {/* the still poster: shown until the first 3D frame is drawn, and kept if WebGL is unavailable.
          It is a render of our own model on a transparent ground, never a white box. */}
      {posterOk && status !== "ready" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={posterSrc} alt="" className="absolute inset-0 h-full w-full object-contain" onError={() => setPosterOk(false)} draggable={false} />
      )}
    </div>
  );
}
