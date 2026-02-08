import { useState, useEffect, useRef } from "react";
import "./App.css";
import image1 from "./assets/image1.jpeg";
import image2 from "./assets/image2.jpeg";
import image3 from "./assets/image3.jpeg";
import image4 from "./assets/image4.jpeg";
import cancionSrc from "./assets/cancion.mp3";

const PHOTOS = [
  image1,
  image2,
  image3,
  image4,
];

/* Simple seeded pseudo-random for deterministic but chaotic values */
function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 49297;
  return x - Math.floor(x);
}

const HEART_EMOJIS = ["💕", "💗", "💖", "❤️", "💘", "💝", "🩷", "♥️","🤍"];
const CONFETTI_EMOJIS = ["💖", "💕", "❤️", "💗", "🩷", "💝", "✨", "💘", "🌹", "♥️","🤍"];

const FLOATING_STYLES = Array.from({ length: 20 }).map((_, i) => ({
  emoji: HEART_EMOJIS[i % HEART_EMOJIS.length],
  left: `${seededRandom(i + 100) * 100}%`,
  animationDuration: `${4 + seededRandom(i + 200) * 6}s`,
  animationDelay: `${seededRandom(i + 300) * 2}s`,
  fontSize: `${0.8 + seededRandom(i + 400) * 1.5}rem`,
}));

const CONFETTI_STYLES = Array.from({ length: 50 }).map((_, i) => ({
  emoji: CONFETTI_EMOJIS[i % CONFETTI_EMOJIS.length],
  left: `${seededRandom(i + 500) * 100}%`,
  animationDuration: `${1.5 + seededRandom(i + 600) * 3.5}s`,
  animationDelay: `${seededRandom(i + 700) * 2}s`,
  fontSize: `${0.8 + seededRandom(i + 800) * 2.2}rem`,
  swayAmount: `${(seededRandom(i + 900) - 0.5) * 150}px`,
}));

const NO_MESSAGES = [
  "Esa no es una opcion! 😏",
  "Intenta de nuevo... solo SI funciona! 🤍",
  "No, el boton esta mal! 🙈",
  "Estas segura? Piensa de nuevo... 💗",
  "Ese boton no funciona! 😘",
  "Buen intento! Pero solo SI funciona 🤍",
  
];

/* Photo positions: each one is a polaroid scattered around the viewport */
const PHOTO_PLACEMENTS = [
  { className: "polaroid polaroid-1", rotation: "-7deg", emoji: "💑" },
  { className: "polaroid polaroid-2", rotation: "5deg", emoji: "💏" },
  { className: "polaroid polaroid-3", rotation: "4deg", emoji: "👫" },
  { className: "polaroid polaroid-4", rotation: "-5deg", emoji: "💕" },
];

function FloatingHearts() {
  return (
    <div className="hearts-bg">
      {FLOATING_STYLES.map((s, i) => (
        <span
          key={i}
          className="floating-heart"
          style={{
            left: s.left,
            animationDuration: s.animationDuration,
            animationDelay: s.animationDelay,
            fontSize: s.fontSize,
          }}
        >
          {s.emoji}
        </span>
      ))}
    </div>
  );
}

function ConfettiHearts() {
  return (
    <div className="confetti-container">
      {CONFETTI_STYLES.map((s, i) => (
        <span
          key={i}
          className="confetti-heart"
          style={{
            left: s.left,
            animationDuration: s.animationDuration,
            animationDelay: s.animationDelay,
            fontSize: s.fontSize,
            "--sway": s.swayAmount,
          } as React.CSSProperties}
        >
          {s.emoji}
        </span>
      ))}
    </div>
  );
}

function ScatteredPhotos() {
  return (
    <>
      {PHOTOS.map((src, i) => {
        const p = PHOTO_PLACEMENTS[i];
        return (
          <div
            key={i}
            className={p.className}
            style={{ "--rotation": p.rotation } as React.CSSProperties}
          >
            <div className="polaroid-inner">
              <img
                src={src}
                alt={`Us together ${i + 1}`}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.src =
                    "data:image/svg+xml," +
                    encodeURIComponent(
                      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect fill="#2d0a1a" width="200" height="200"/><text x="100" y="90" text-anchor="middle" font-size="40">${p.emoji}</text><text x="100" y="130" text-anchor="middle" fill="#ff6b9d" font-family="sans-serif" font-size="12">Photo ${i + 1}</text></svg>`
                    );
                }}
              />
            </div>
          </div>
        );
      })}
    </>
  );
}

function App() {
  const [started, setStarted] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [noMessage, setNoMessage] = useState<string | null>(null);
  const [noClickCount, setNoClickCount] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleStart = () => {
    setStarted(true);
    const audio = new Audio(cancionSrc);
    audio.loop = true;
    audio.volume = 0.4;
    audio.play().catch(() => {});
    audioRef.current = audio;
  };

  // Maneja el timeout con useEffect — se reinicia cada vez que noMessage cambia
  useEffect(() => {
    if (!noMessage) return;

    // Limpiar el timer anterior si existe (reiniciar contador)
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setNoMessage(null);
      timerRef.current = null;
    }, 2500);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [noMessage]);

  const handleNoClick = () => {
    const msg = NO_MESSAGES[noClickCount % NO_MESSAGES.length];
    // Si el mismo mensaje ya está visible, forzar re-render para reiniciar el timer
    if (noMessage === msg) {
      setNoMessage(null);
      requestAnimationFrame(() => setNoMessage(msg));
    } else {
      setNoMessage(msg);
    }
    setNoClickCount((c) => c + 1);
  };

  // Intro screen — click to start (needed for browser autoplay policy)
  if (!started) {
    return (
      <>
        <FloatingHearts />
        <div className="scene">
          <div className="center-content text-center flex flex-col items-center justify-center gap-4">
            <div className="text-7xl mb-6 pulse-heart">💌</div>
            <p className="fade-in text-pink-200/60 text-2xl font-medium mb-8 italic">
              Tengo algo especial para ti...
            </p>
            <button className="yes-btn fade-in fade-in-delay-1" onClick={handleStart}>
              Abrir 🤍
            </button>
          </div>
        </div>
      </>
    );
  }

  if (accepted) {
    return (
      <>
        <FloatingHearts />
        <ConfettiHearts />
        <div className="scene">
          <ScatteredPhotos />
          <div className="center-content celebration text-center max-w-lg mx-auto px-6">
            <div className="text-7xl mb-6 pulse-heart">🤍</div>
            <h1 className="knew-it-text text-5xl md:text-6xl font-bold mb-6">
              Sabia que ibas a decir SI!
            </h1>
            <div className="flex flex-col items-center justify-center gap-4">

            <p className="text-xl md:text-2xl text-pink-200/80 mb-8 font-light leading-relaxed">
              Recuerda que te amo mutotes.
              <br />
              Feliz San Valentin, mi amor!
            </p>
            
            <div className="text-5xl space-x-2">
              <span className="pulse-heart inline-block" style={{ animationDelay: "0s" }}>💕</span>
              <span className="pulse-heart inline-block" style={{ animationDelay: "0.3s" }}>💗</span>
              <span className="pulse-heart inline-block" style={{ animationDelay: "0.6s" }}>💕</span>
            </div>
            <p className=" text-pink-300/50 text-sm italic">
              la quiero amarrar mi amor, mia por SIEEEMPREEE!
            </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <FloatingHearts />

      <div className="scene">
        {/* Center content */}
        <div className="center-content flex flex-col items-center justify-center gap-4">
          {/* Date */}
          <p className="fade-in text-pink-300/60 text-sm tracking-[0.3em] uppercase mb-3">
            Febrero 14, 2026
          </p>

          
          <p className="fade-in fade-in-delay-1 text-base sm:text-lg text-pink-100/60 font-light italic max-w-sm mx-auto leading-relaxed mb-8 text-center ">
            Mi morenita hermosa preciosa 
          </p>
          <h1 className="fade-in proposal-title text-4xl sm:text-5xl md:text-7xl font-bold leading-tight mb-4">
            Quieres ser mi San Valentin? 
          </h1>

          

          {/* Buttons */}
          <div className="fade-in fade-in-delay-2 relative inline-flex flex-col items-center gap-4">
     

            <button className="yes-btn" onClick={() => setAccepted(true)}>
              Si, quiero ser tu San Valentin! 🤍
            </button>

            <div className="no-btn-wrapper">
              <button className="no-btn" onClick={handleNoClick}>
                No...
              </button>
              {noMessage && (
                <div className="no-tooltip" key={noMessage + noClickCount}>
                  {noMessage}
                </div>
              )}
            </div>
          </div>

          <p className="fade-in fade-in-delay-3 mt-8 text-pink-300/60 text-xs">
            Hecho con 🤍 solo para ti
          </p>
        </div>
      </div>
    </>
  );
}

export default App;
