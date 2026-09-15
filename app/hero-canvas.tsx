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
            antialias: false,
            powerPreference: "low-power",
          });
        } catch {
          return;
        }
        renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
        renderer.domElement.setAttribute("aria-hidden", "true");
        el.appendChild(renderer.domElement);
        const scene = new THREE.Scene(),
          camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        const geometry = new THREE.PlaneGeometry(2, 2);
        const target = new THREE.Vector2(0.5, 0.5),
          mouse = target.clone();
        let ready = false,
          visible = true;
        const texture = new THREE.TextureLoader().load(src, () => {
          ready = true;
          resize();
        });
        texture.colorSpace = THREE.SRGBColorSpace;
        const material = new THREE.ShaderMaterial({
          uniforms: {
            uImage: { value: texture },
            uMouse: { value: mouse },
            uAspect: { value: new THREE.Vector2(1, 1) },
            uStrength: { value: 0 },
          },
          vertexShader:
            "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}",
          fragmentShader:
            `uniform sampler2D uImage; uniform vec2 uMouse; uniform vec2 uAspect; uniform float uStrength; varying vec2 vUv; void main(){vec2 p=(vUv-.5)*uAspect+.5;vec2 d=vUv-uMouse;float lens=exp(-dot(d,d)*12.);p+=d*lens*.012*uStrength;p+=(uMouse-.5)*.005;vec4 color=texture2D(uImage,clamp(p,.001,.999));gl_FragColor=color;#include <tonemapping_fragment>\n#include <colorspace_fragment>}`.replace(
              ";#include",
              ";\n#include",
            ),
        });
        scene.add(new THREE.Mesh(geometry, material));
        function resize() {
          if (disposed) return;
          const w = el!.clientWidth,
            h = el!.clientHeight;
          renderer.setSize(w, h);
          const ratio = w / h,
            photo = texture.image
              ? texture.image.width / texture.image.height
              : 1.5;
          material.uniforms.uAspect.value.set(
            Math.min(1, ratio / photo) * 0.98,
            Math.min(1, photo / ratio) * 0.98,
          );
        }
        const move = (e: PointerEvent) =>
          target.set(
            e.clientX / window.innerWidth,
            1 - e.clientY / window.innerHeight,
          );
        const observer = new IntersectionObserver((entries) => {
          visible = entries[0].isIntersecting;
        });
        observer.observe(el);
        const sizeObserver = new ResizeObserver(resize);
        sizeObserver.observe(el);
        window.addEventListener("pointermove", move, { passive: true });
        renderer.setAnimationLoop(() => {
          if (!ready || !visible || document.hidden) return;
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
          texture.dispose();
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
