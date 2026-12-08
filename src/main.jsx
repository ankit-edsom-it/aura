import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./style.css";
gsap.registerPlugin(ScrollTrigger);
const finishes = [
  { name: "Obsidian", hex: "#34363b" },
  { name: "Glacier", hex: "#d8d9d2" },
  { name: "Sage", hex: "#80988a" },
];
function App() {
  const canvas = useRef(null),
    root = useRef(null),
    material = useRef(null),
    [finish, setFinish] = useState(0),
    [failed, setFailed] = useState(false),
    [bag, setBag] = useState(false),
    [qty, setQty] = useState(0);
  useEffect(() => {
    if (material.current) material.current.color.set(finishes[finish].hex);
  }, [finish]);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      setFailed(true);
      return;
    }
    const host = canvas.current;
    host.appendChild(renderer.domElement);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setClearColor(0, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.5;
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 9.5);
    scene.add(new THREE.HemisphereLight(0xe6edff, 0x292525, 2));
    for (const [color, intensity, x, y, z] of [
      [0xffffff, 4, 4, 5, 5],
      [0xb7ff8b, 3, -4, 2, -3],
      [0x829aff, 3, 1, -3, 4],
    ]) {
      const l = new THREE.DirectionalLight(color, intensity);
      l.position.set(x, y, z);
      scene.add(l);
    }
    const model = new THREE.Group();
    scene.add(model);
    const shell = new THREE.MeshStandardMaterial({
      color: finishes[0].hex,
      metalness: 0.65,
      roughness: 0.28,
    });
    material.current = shell;
    const rubber = new THREE.MeshStandardMaterial({
      color: 0x17191b,
      roughness: 0.85,
    });
    const metal = new THREE.MeshStandardMaterial({
      color: 0x9c9da0,
      metalness: 0.85,
      roughness: 0.25,
    });
    function mesh(g, m, parent = model) {
      const o = new THREE.Mesh(g, m);
      parent.add(o);
      return o;
    }
    const pts = [];
    for (let i = 0; i <= 64; i++) {
      const a = (Math.PI * i) / 64;
      pts.push(
        new THREE.Vector3(1.35 * Math.cos(a), 0.18 + 1.72 * Math.sin(a), 0),
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    mesh(new THREE.TubeGeometry(curve, 80, 0.13, 12, false), shell);
    const inner = pts
      .slice(9, 56)
      .map((p) => new THREE.Vector3(p.x * 0.94, p.y - 0.15, p.z));
    mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(inner),
        64,
        0.14,
        12,
        false,
      ),
      rubber,
    );
    for (const side of [-1, 1]) {
      const cup = new THREE.Group();
      cup.position.set(side * 1.34, -0.48, 0);
      cup.rotation.z = side * 0.09;
      model.add(cup);
      const arm = mesh(new THREE.BoxGeometry(0.17, 0.75, 0.25), metal);
      arm.position.set(side * 1.35, -0.02, 0);
      const body = mesh(
        new THREE.CylinderGeometry(0.65, 0.65, 0.38, 64),
        shell,
        cup,
      );
      body.rotation.z = Math.PI / 2;
      body.scale.set(1, 1, 1.16);
      const rim = mesh(
        new THREE.CylinderGeometry(0.57, 0.57, 0.06, 64),
        metal,
        cup,
      );
      rim.rotation.z = Math.PI / 2;
      rim.position.x = side * 0.22;
      rim.scale.z = 1.15;
      const pad = mesh(
        new THREE.TorusGeometry(0.46, 0.18, 20, 64),
        rubber,
        cup,
      );
      pad.rotation.y = Math.PI / 2;
      pad.position.x = -side * 0.26;
      pad.scale.y = 1.19;
      const center = mesh(
        new THREE.CylinderGeometry(0.37, 0.37, 0.08, 48),
        rubber,
        cup,
      );
      center.rotation.z = Math.PI / 2;
      center.position.x = -side * 0.28;
      for (let i = 0; i < 3; i++) {
        const button = mesh(
          new THREE.BoxGeometry(0.08, 0.13, 0.08),
          metal,
          cup,
        );
        button.position.set(side * 0.12, -0.57, 0.15 + i * 0.12);
      }
    }
    const pose = { x: 1.35, y: 0, ry: -0.42, rz: -0.12, s: 1 };
    const pointer = { x: 0, y: 0 };
    let frame;
    const resize = () => {
      const w = host.clientWidth,
        h = host.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);
    const move = (e) => {
      pointer.x = e.clientX / innerWidth - 0.5;
      pointer.y = e.clientY / innerHeight - 0.5;
    };
    window.addEventListener("pointermove", move);
    const ctx = gsap.context(() => {
      if (reduced) return;
      gsap.from(".hero-copy > *", {
        opacity: 0,
        y: 35,
        stagger: 0.12,
        duration: 1.1,
        ease: "power3.out",
      });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".story",
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
        },
      });
      tl.to(pose, {
        x: -1.5,
        y: 0.1,
        ry: Math.PI * 0.7,
        rz: 0.15,
        s: 1.15,
        duration: 1,
      })
        .to(pose, {
          x: 1.45,
          y: 0,
          ry: Math.PI * 1.4,
          rz: -0.1,
          s: 0.9,
          duration: 1,
        })
        .to(pose, {
          x: 0,
          y: 0.35,
          ry: Math.PI * 2 - 0.35,
          rz: 0,
          s: 1.05,
          duration: 1,
        });
      gsap.utils
        .toArray(".reveal")
        .forEach((el) =>
          gsap.from(el, {
            opacity: 0,
            y: 40,
            duration: 0.85,
            scrollTrigger: { trigger: el, start: "top 88%" },
          }),
        );
    }, root);
    function draw(t) {
      const mobile = innerWidth < 760;
      model.position.set(
        mobile ? 0 : pose.x,
        pose.y +
          (mobile ? 0.7 : 0) +
          (reduced ? 0 : Math.sin(t * 0.0015) * 0.045),
        0,
      );
      model.rotation.y = pose.ry + (reduced ? 0 : pointer.x * 0.25);
      model.rotation.x = reduced ? 0 : pointer.y * 0.15;
      model.rotation.z = pose.rz;
      model.scale.setScalar(pose.s * (mobile ? 0.72 : 1));
      renderer.render(scene, camera);
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      ctx.revert();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      scene.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
      host.removeChild(renderer.domElement);
      material.current = null;
    };
  }, []);
  return (
    <main ref={root}>
      <header>
        <a className="logo" href="#home">
          AURA<span>®</span>
        </a>
        <nav>
          <a href="#design">Design</a>
          <a href="#sound">Sound</a>
          <a href="#specs">Specs</a>
        </nav>
        <button onClick={() => setBag(true)}>Bag ({qty})</button>
      </header>
      <div className="story" id="home">
        <div
          className="stage"
          ref={canvas}
          aria-label="Interactive 3D headphone model"
        >
          {failed && (
            <div className="fallback">
              AURA / 01
              <br />
              3D preview unavailable on this device
            </div>
          )}
        </div>
        <section className="panel hero">
          <div className="hero-copy">
            <p className="eyebrow">01 / THE NEXT FREQUENCY</p>
            <h1>
              Sound.
              <br />
              <em>Unbound.</em>
            </h1>
            <p>Meet AURA One. Engineered to make the world disappear.</p>
            <a className="cta" href="#buy">
              Discover AURA ↗
            </a>
          </div>
          <span className="scroll">SCROLL TO EXPLORE ↓</span>
        </section>
        <section className="panel right" id="design">
          <div className="copy reveal">
            <p className="eyebrow">02 / FORM MEETS FEELING</p>
            <h2>
              Designed
              <br />
              to disappear.
            </h2>
            <p>
              Soft-touch cushions. Sculpted aluminum. A silhouette that feels as
              effortless as it looks.
            </p>
          </div>
        </section>
        <section className="panel" id="sound">
          <div className="copy reveal">
            <p className="eyebrow">03 / PURE IMMERSION</p>
            <h2>
              Less noise.
              <br />
              <em>More you.</em>
            </h2>
            <p>
              Imagine adaptive noise cancellation and a spacious soundstage that
              puts you at the center of every track.
            </p>
            <div className="stat">
              40<span> mm</span>
            </div>
            <small>Concept dynamic driver</small>
          </div>
        </section>
        <section className="panel buy" id="buy">
          <div className="buy-copy">
            <p className="eyebrow">04 / MAKE IT YOURS</p>
            <h2>AURA One</h2>
            <div className="swatches">
              {finishes.map((f, i) => (
                <button
                  key={f.name}
                  aria-label={f.name}
                  aria-pressed={finish === i}
                  className={finish === i ? "selected" : ""}
                  style={{ background: f.hex }}
                  onClick={() => setFinish(i)}
                />
              ))}
            </div>
            <p>{finishes[finish].name} · ₹24,999</p>
            <button
              className="cta"
              onClick={() => {
                setQty((q) => q + 1);
                setBag(true);
              }}
            >
              Add to bag ↗
            </button>
          </div>
        </section>
      </div>
      <section className="specs" id="specs">
        <p className="eyebrow">05 / THE DETAILS</p>
        <h2 className="reveal">Built for the feeling.</h2>
        <div className="spec-grid">
          {[
            ["40h", "Battery life"],
            ["40mm", "Dynamic drivers"],
            ["BT 5.3", "Wireless connection"],
            ["ANC", "Noise cancellation"],
          ].map(([a, b]) => (
            <article className="reveal" key={a}>
              <strong>{a}</strong>
              <p>{b}</p>
            </article>
          ))}
        </div>
        <p className="note">
          AURA One is a fictional product concept. Specifications and prices are
          illustrative.
        </p>
      </section>
      <footer>
        <a className="logo" href="#home">
          AURA®
        </a>
        <span>Sound beyond limits.</span>
        <a href="#home">Back to top ↑</a>
      </footer>
      {bag && (
        <div className="overlay" onClick={() => setBag(false)}>
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close" onClick={() => setBag(false)}>
              Close ×
            </button>
            <h2>Your bag</h2>
            {qty ? (
              <>
                <p>AURA One · Demo product</p>
                <div className="quantity">
                  <button onClick={() => setQty((q) => Math.max(0, q - 1))}>
                    −
                  </button>
                  {qty}
                  <button onClick={() => setQty((q) => q + 1)}>+</button>
                </div>
                <h3>₹{(24999 * qty).toLocaleString("en-IN")}</h3>
                <p>Concept store — checkout is not connected.</p>
              </>
            ) : (
              <p>Your bag is empty.</p>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")).render(<App />);
