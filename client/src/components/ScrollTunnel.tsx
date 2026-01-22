import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useRef, useState } from "react";
import gsap from "gsap";
import html2canvas from "html2canvas";

export default function TypographyTunnel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isDissolving, setIsDissolving] = useState(false);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 40,
    damping: 35,
    restDelta: 0.001,
  });

  // World fade in
  const worldOpacity = useTransform(smoothProgress, [0, 0.05], [0, 1]);
  
  // --- DESIGN PARAMETERS ---
  const STRETCH_X = 6; 
  const STRETCH_Y = 1.2; // Reduced back from 2.5 to make them flatter
  const TILT_ANGLE = 45; // Square 90 degrees to create flat floor/ceiling
  const FONT_SIZE = "45vh"; // Massive font size to cover the floor/ceiling area
  const VERTICAL_GAP = 50; // vh - balanced gap for flat planes
  
  // TRANSFORMATION:
  const actScaleX = useTransform(smoothProgress, [0, 0.15], [1, STRETCH_X]);
  const actScaleY = useTransform(smoothProgress, [0, 0.15], [1, STRETCH_Y]);
  
  const actSplitY = useTransform(smoothProgress, [0.15, 0.3], [0, VERTICAL_GAP]);
  const actRotationX = useTransform(smoothProgress, [0.15, 0.3], [0, TILT_ANGLE]);
  
  const actTranslateZ = useTransform(smoothProgress, [0, 0.3], [-3500, -500]);

  // Corridor Reveal Logic: 
  const corridorRevealZ = useTransform(smoothProgress, [0.2, 1], [-15000, -35000]);

  // Floating Text Logic
  const dateOpacity = useTransform(smoothProgress, [0.45, 0.55, 0.65], [0, 1, 0]);
  const dateZ = useTransform(smoothProgress, [0.4, 0.7], [-2000, 1000]);

  const ffmOpacity = useTransform(smoothProgress, [0.7, 0.8, 0.9], [0, 1, 0]);
  const ffmZ = useTransform(smoothProgress, [0.65, 0.95], [-2000, 1000]);

  // Tickets Button Logic
  const buttonOpacity = useTransform(smoothProgress, [0.92, 0.98], [0, 1]);
  const buttonScale = useTransform(smoothProgress, [0.92, 1], [0.8, 1]);
  const pointerEvents = useTransform(smoothProgress, [0, 0.95], ["none", "auto"]);

  // Environmental transitions
  const fogOpacity = useTransform(smoothProgress, [0.5, 0.9], [0, 1]);
  const cameraZ = useTransform(smoothProgress, [0.3, 1], [0, 25000]);

  const handleDissolve = async () => {
    if (isDissolving || !buttonRef.current || smoothProgress.get() < 0.9) return;
    setIsDissolving(true);

    const button = buttonRef.current;
    button.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
    button.style.color = "#ffffff";
    button.style.borderColor = "rgba(255, 255, 255, 0.2)";

    try {
      const canvas = await html2canvas(button, {
        backgroundColor: null,
        scale: 1,
        logging: false,
        useCORS: true,
      });

      const { width, height } = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      
      const imageData = ctx.getImageData(0, 0, width, height);
      const pixelData = imageData.data;
      
      const rect = button.getBoundingClientRect();
      const particleCanvas = document.createElement("canvas");
      particleCanvas.width = window.innerWidth;
      particleCanvas.height = window.innerHeight;
      particleCanvas.style.position = "fixed";
      particleCanvas.style.left = "0";
      particleCanvas.style.top = "0";
      particleCanvas.style.width = "100vw";
      particleCanvas.style.height = "100vh";
      particleCanvas.style.pointerEvents = "none";
      particleCanvas.style.zIndex = "100";
      document.body.appendChild(particleCanvas);

      const pCtx = particleCanvas.getContext("2d");
      if (!pCtx) return;

      const particles: any[] = [];
      const step = 4;

      for (let x = 0; x < width; x += step) {
        for (let y = 0; y < height; y += step) {
          const i = (y * width + x) * 4;
          const alpha = pixelData[i + 3];
          
          if (alpha > 0) {
            const angle = Math.random() * Math.PI * 2;
            const velocity = 2 + Math.random() * 4;
            particles.push({
              x: rect.left + x,
              y: rect.top + y,
              vx: Math.cos(angle) * velocity,
              vy: Math.sin(angle) * velocity,
              size: 2 + Math.random() * 2,
              color: `rgba(${pixelData[i]}, ${pixelData[i+1]}, ${pixelData[i+2]}, ${alpha / 255})`,
              life: 1,
              decay: 0.01 + Math.random() * 0.02
            });
          }
        }
      }

      const animate = () => {
        pCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
        let living = false;

        particles.forEach(p => {
          if (p.life > 0) {
            living = true;
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;
            
            const radius = Math.max(0, p.size * p.life);
            if (radius > 0) {
              pCtx.fillStyle = p.color.replace(/[\d.]+\)$/g, `${Math.max(0, p.life)})`);
              pCtx.beginPath();
              pCtx.arc(p.x, p.y, radius, 0, Math.PI * 2);
              pCtx.fill();
            }
          }
        });

        if (living) {
          requestAnimationFrame(animate);
        } else {
          particleCanvas.remove();
        }
      };

      animate();

    } catch (e) {
      console.error("Dissolve failed", e);
      setIsDissolving(false);
      button.style.visibility = "visible";
    }
  };

  return (
    <div ref={containerRef} className="h-[600vh] bg-black">
      <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden perspective-[1000px] bg-black text-white">
        
        {/* Floating Middle Text: 26.02.26 */}
        <motion.div
          className="absolute z-30 font-display text-white text-[8vh] tracking-widest pointer-events-none antialiased"
          style={{
            opacity: dateOpacity,
            translateZ: dateZ,
          }}
        >
          26.02.26
        </motion.div>

        {/* Floating Middle Text: FFM */}
        <motion.div
          className="absolute z-30 font-display text-white text-[12vh] tracking-[0.2em] pointer-events-none antialiased"
          style={{
            opacity: ffmOpacity,
            translateZ: ffmZ,
          }}
        >
          FFM
        </motion.div>

        {/* Tickets Button - Glass UI */}
        <motion.div
          className="absolute z-60 pointer-events-auto"
          style={{
            opacity: isDissolving ? 0 : buttonOpacity,
            scale: buttonScale,
            pointerEvents: pointerEvents as any,
          }}
        >
          <button 
            ref={buttonRef}
            onClick={handleDissolve}
            data-testid="button-tickets"
            className="px-12 py-5 bg-[rgba(255,255,255,0.1)] backdrop-blur-xl border border-[rgba(255,255,255,0.2)] rounded-full text-[#ffffff] font-display text-xl uppercase tracking-[0.3em] hover:bg-[rgba(255,255,255,0.2)] transition-all duration-500 shadow-[0_0_30px_rgba(255,255,255,0.1)] cursor-pointer"
          >
            Tickets
          </button>
        </motion.div>

        {/* Depth Fog - Neutral White */}
        <motion.div 
          className="absolute inset-0 z-40 pointer-events-none"
          style={{
            opacity: fogOpacity,
            background: 'radial-gradient(circle at center, transparent 10%, rgba(255, 255, 255, 0.03) 40%, rgba(0, 0, 0, 0.98) 95%)',
          }}
        />

        {/* --- MAIN 3D WORLD --- */}
        <motion.div 
          className="relative w-full h-full preserve-3d"
          style={{ translateZ: cameraZ, opacity: worldOpacity }}
        >
          {/* Corridor Reveal Curtain */}
          <motion.div 
            className="absolute inset-[-500%] bg-black z-[5]"
            style={{ translateZ: corridorRevealZ }}
          />

          {/* Repeating Tunnel Segments */}
          {[...Array(15)].map((_, i) => (
            <div key={i} className="absolute inset-0 preserve-3d" style={{ transform: `translateZ(${-i * 2500}px)` }}>
              
              {/* Ceiling ACT */}
              <motion.div 
                className="absolute top-1/2 left-[-100%] w-[300%] h-fit flex items-center justify-center pointer-events-none"
                style={{ 
                  originY: "bottom",
                  y: useTransform(actSplitY, (v) => `-${v}vh`),
                  rotateX: useTransform(actRotationX, (v) => -v),
                  scaleX: actScaleX,
                  scaleY: actScaleY,
                  translateZ: actTranslateZ,
                  translateY: "-50%",
                  opacity: i === 0 ? 1 : useTransform(smoothProgress, [0.15 + (i * 0.03), 0.25 + (i * 0.03)], [0, 1])
                }}
              >
                <motion.div 
                  className="font-display text-white tracking-[0.05em] uppercase select-none antialiased blur-[0.2px]"
                  style={{ fontSize: FONT_SIZE }}
                >
                  ACT
                </motion.div>
              </motion.div>

              {/* Floor ACT */}
              <motion.div 
                className="absolute top-1/2 left-[-100%] w-[300%] h-fit flex items-center justify-center pointer-events-none"
                style={{ 
                  originY: "top",
                  y: useTransform(actSplitY, (v) => `${v}vh`),
                  rotateX: useTransform(actRotationX, (v) => v),
                  scaleX: actScaleX,
                  scaleY: actScaleY,
                  translateZ: actTranslateZ,
                  translateY: "-50%",
                  opacity: i === 0 ? 1 : useTransform(smoothProgress, [0.15 + (i * 0.03), 0.25 + (i * 0.03)], [0, 1])
                }}
              >
                <motion.div 
                  className="font-display text-white tracking-[0.05em] uppercase select-none antialiased blur-[0.2px]"
                  style={{ fontSize: FONT_SIZE }}
                >
                  ACT
                </motion.div>
              </motion.div>
            </div>
          ))}

        </motion.div>

        {/* Depth Vignette */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_15%,black_100%)] z-50" />
      </div>
    </div>
  );
}
