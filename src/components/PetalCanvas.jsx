import { useEffect, useRef } from 'react';
import p5 from 'p5';

/**
 * Ambient organic p5.js canvas rendering soft watercolor aura waves
 * and floating rose-quartz petals in the brand palette (#fb6f92, #f9d6d5, #fffafb).
 */
export default function PetalCanvas({ className = '' }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const sketch = (p) => {
      let petals = [];
      let blobs = [];

      const createPetal = (randomY = false) => ({
        x: p.random(p.width),
        y: randomY ? p.random(p.height) : p.random(-60, -10),
        size: p.random(8, 20),
        speedY: p.random(0.28, 0.72),
        swayAmp: p.random(0.35, 1.1),
        swayFreq: p.random(0.01, 0.025),
        angle: p.random(p.TWO_PI),
        spin: p.random(-0.014, 0.014),
        phase: p.random(p.TWO_PI),
        isAccent: p.random() > 0.65,
        alpha: p.random(45, 105),
      });

      const initElements = () => {
        const area = p.width * p.height;
        const petalCount = p.constrain(Math.floor(area / 22000), 14, 34);
        petals = Array.from({ length: petalCount }, () => createPetal(true));

        blobs = [
          {
            baseX: p.width * 0.18,
            baseY: p.height * 0.25,
            radius: Math.min(p.width, p.height) * 0.48,
            color: [249, 214, 213, 85],
            offset: 0.4,
          },
          {
            baseX: p.width * 0.84,
            baseY: p.height * 0.62,
            radius: Math.min(p.width, p.height) * 0.56,
            color: [251, 111, 146, 32],
            offset: 2.1,
          },
          {
            baseX: p.width * 0.52,
            baseY: p.height * 0.82,
            radius: Math.min(p.width, p.height) * 0.4,
            color: [249, 214, 213, 65],
            offset: 4.2,
          },
        ];
      };

      p.setup = () => {
        const rect = container.getBoundingClientRect();
        const canvas = p.createCanvas(
          Math.max(rect.width, 300),
          Math.max(rect.height, 360)
        );
        canvas.style('display', 'block');
        p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
        p.noStroke();
        initElements();

        if (prefersReducedMotion) {
          p.noLoop();
        }
      };

      p.windowResized = () => {
        if (!container) return;
        const rect = container.getBoundingClientRect();
        p.resizeCanvas(Math.max(rect.width, 300), Math.max(rect.height, 360));
        initElements();
        if (prefersReducedMotion) {
          p.redraw();
        }
      };

      p.draw = () => {
        p.clear();
        const t = p.frameCount * 0.008;

        // Soft organic breathing watercolor blobs
        blobs.forEach((blob) => {
          const driftX = prefersReducedMotion ? 0 : Math.sin(t + blob.offset) * 18;
          const driftY = prefersReducedMotion ? 0 : Math.cos(t * 0.85 + blob.offset) * 14;
          const [r, g, b, a] = blob.color;

          for (let step = 3; step >= 1; step -= 1) {
            p.fill(r, g, b, a / step);
            p.ellipse(
              blob.baseX + driftX,
              blob.baseY + driftY,
              blob.radius * (0.55 + step * 0.28),
              blob.radius * (0.5 + step * 0.26)
            );
          }
        });

        // Subtle silk-ribbon wave using Perlin noise
        p.noFill();
        p.stroke(251, 111, 146, 36);
        p.strokeWeight(1.5);
        p.beginShape();
        for (let x = 0; x <= p.width; x += 24) {
          const n = p.noise(x * 0.004, t * 0.45);
          const y = p.height * 0.68 + (n - 0.5) * 90;
          p.curveVertex(x, y);
        }
        p.endShape();
        p.noStroke();

        // Floating petals with gentle pointer repulsion
        petals.forEach((petal, idx) => {
          if (!prefersReducedMotion) {
            petal.y += petal.speedY;
            petal.x += Math.sin(p.frameCount * petal.swayFreq + petal.phase) * petal.swayAmp;
            petal.angle += petal.spin;

            if (p.mouseX > 0 && p.mouseY > 0) {
              const dx = petal.x - p.mouseX;
              const dy = petal.y - p.mouseY;
              const distSq = dx * dx + dy * dy;
              if (distSq < 9000 && distSq > 4) {
                const force = (1 - Math.sqrt(distSq) / 95) * 0.9;
                petal.x += (dx / Math.sqrt(distSq)) * force;
                petal.y += (dy / Math.sqrt(distSq)) * force;
              }
            }

            if (petal.y > p.height + 30) {
              petals[idx] = createPetal(false);
            }
          }

          p.push();
          p.translate(petal.x, petal.y);
          p.rotate(petal.angle);
          if (petal.isAccent) {
            p.fill(251, 111, 146, petal.alpha);
          } else {
            p.fill(249, 214, 213, petal.alpha + 45);
          }
          // Organic teardrop / petal silhouette
          p.beginShape();
          const s = petal.size;
          p.vertex(0, -s * 0.6);
          p.bezierVertex(s * 0.7, -s * 0.2, s * 0.55, s * 0.55, 0, s * 0.65);
          p.bezierVertex(-s * 0.55, s * 0.55, -s * 0.7, -s * 0.2, 0, -s * 0.6);
          p.endShape(p.CLOSE);
          p.pop();
        });
      };
    };

    const p5Instance = new p5(sketch, container);
    return () => {
      p5Instance.remove();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    />
  );
}
