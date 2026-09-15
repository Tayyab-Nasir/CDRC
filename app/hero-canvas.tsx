"use client";
import { useEffect, useRef } from "react";

export default function HeroCanvas({
  src,
  enabled,
}: {
  src: string;
  enabled: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el || !enabled || !matchMedia("(pointer:fine)").matches) return;
    let disposed = false,
      stop = () => {};
    import("three")
      .then((THREE) => {
        if (disposed) return;
        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: "low-power",
          });
        } catch {
          return;
        }
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.domElement.setAttribute("aria-hidden", "true");
        el.appendChild(renderer.domElement);
        const scene = new THREE.Scene(),
          camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        const geometry = new THREE.PlaneGeometry(2, 2);
        const target = new THREE.Vector2(0.5, 0.5),
          mouse = target.clone();
        let visible = true;
        const material = new THREE.ShaderMaterial({
          uniforms: {
            uMouse: { value: mouse },
            uAspect: { value: new THREE.Vector2(1, 1) },
            uStrength: { value: 0 },
            uTime: { value: 0 },
          },
          vertexShader:
            "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}",
          transparent: true,
          fragmentShader: `uniform vec2 uMouse; uniform vec2 uAspect; uniform float uStrength; uniform float uTime; varying vec2 vUv;
            void main(){vec2 d=(vUv-uMouse)*uAspect;float r=length(d);float a=atan(d.y,d.x);float curve=sin(a*3.+uTime*.35)*.009;
            float rings=abs(sin((r+curve)*58.-uTime*.5));float line=1.-smoothstep(.025,.07,rings);
            float fade=smoothstep(.035,.085,r)*(1.-smoothstep(.19,.28,r));
            gl_FragColor=vec4(.78,.70,.59,line*fade*uStrength*.25);}`,
        });
        scene.add(new THREE.Mesh(geometry, material));
        function resize() {
          if (disposed) return;
          const w = el!.clientWidth,
            h = el!.clientHeight;
          renderer.setSize(w, h);
          material.uniforms.uAspect.value.set(w / h, 1);
        }
        const move = (e: PointerEvent) => {
          const bounds = el!.getBoundingClientRect();
          target.set(
            (e.clientX - bounds.left) / bounds.width,
            1 - (e.clientY - bounds.top) / bounds.height,
          );
        };
        const observer = new IntersectionObserver((entries) => {
          visible = entries[0].isIntersecting;
        });
        observer.observe(el);
        const sizeObserver = new ResizeObserver(resize);
        sizeObserver.observe(el);
        window.addEventListener("pointermove", move, { passive: true });
        renderer.setAnimationLoop(() => {
          if (!visible || document.hidden) return;
          material.uniforms.uTime.value = performance.now() / 1000;
          mouse.lerp(target, 0.045);
          material.uniforms.uStrength.value = Math.min(
            1,
            material.uniforms.uStrength.value + 0.025,
          );
          renderer.render(scene, camera);
        });
        stop = () => {
          renderer.setAnimationLoop(null);
          window.removeEventListener("pointermove", move);
          observer.disconnect();
          sizeObserver.disconnect();
          geometry.dispose();
          material.dispose();
          renderer.dispose();
          renderer.domElement.remove();
        };
        if (disposed) stop();
      })
      .catch(() => {});
    return () => {
      disposed = true;
      stop();
    };
  }, [src, enabled]);
  return <div className="hero-canvas" ref={host} aria-hidden="true" />;
}
