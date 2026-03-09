import React, { useEffect, useMemo, useRef, useState } from "react";

const ANIMALS = [
  { id: "cat", label: "Cat", icon: "🐱" },
  { id: "dog", label: "Dog", icon: "🐶" },
  { id: "bear", label: "Bear", icon: "🐻" },
  { id: "lion", label: "Lion", icon: "🦁" },
  { id: "panda", label: "Panda", icon: "🐼" }
];

function App() {
  const [personName, setPersonName] = useState("Alex");
  const [leftAnimal, setLeftAnimal] = useState(ANIMALS[0].id);
  const [rightAnimal, setRightAnimal] = useState(ANIMALS[1].id);
  const [activePunch, setActivePunch] = useState(null);
  const audioCtxRef = useRef(null);

  const selected = useMemo(() => {
    const map = Object.fromEntries(ANIMALS.map((a) => [a.id, a]));
    return {
      left: map[leftAnimal],
      right: map[rightAnimal]
    };
  }, [leftAnimal, rightAnimal]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  const getAudioContext = () => {
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtxRef.current = new Ctx();
    }
    return audioCtxRef.current;
  };

  const tone = (ctx, freq, start, duration, type = "sine", volume = 0.22) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  };

  const playAnimalSound = (animalId) => {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    if (animalId === "cat") {
      tone(ctx, 900, now, 0.09, "triangle", 0.16);
      tone(ctx, 1200, now + 0.1, 0.08, "triangle", 0.14);
      return;
    }
    if (animalId === "dog") {
      tone(ctx, 260, now, 0.11, "sawtooth", 0.24);
      tone(ctx, 220, now + 0.12, 0.12, "sawtooth", 0.2);
      return;
    }
    if (animalId === "bear") {
      tone(ctx, 110, now, 0.18, "square", 0.28);
      tone(ctx, 90, now + 0.1, 0.2, "square", 0.24);
      return;
    }
    if (animalId === "lion") {
      tone(ctx, 200, now, 0.15, "sawtooth", 0.2);
      tone(ctx, 350, now + 0.08, 0.2, "sawtooth", 0.24);
      tone(ctx, 170, now + 0.22, 0.17, "triangle", 0.16);
      return;
    }
    if (animalId === "panda") {
      tone(ctx, 420, now, 0.07, "sine", 0.18);
      tone(ctx, 320, now + 0.08, 0.07, "sine", 0.18);
      tone(ctx, 260, now + 0.16, 0.07, "sine", 0.16);
      return;
    }
    tone(ctx, 300, now, 0.1, "triangle", 0.2);
  };

  const hitWith = (side) => {
    const animalId = side === "left" ? selected.left.id : selected.right.id;
    playAnimalSound(animalId);
    setActivePunch(side);
    window.setTimeout(() => setActivePunch(null), 450);
  };

  return (
    <main className="game">
      <h1>Sandy Punch Game</h1>

      <label className="nameEditor" htmlFor="name-input">
        Person Name
      </label>
      <input
        id="name-input"
        value={personName}
        onChange={(e) => setPersonName(e.target.value)}
        placeholder="Enter name"
      />

      <section className="arena">
        <div className="fistCard">
          <h2>Left Fist ✊</h2>
          <select
            value={leftAnimal}
            onChange={(e) => setLeftAnimal(e.target.value)}
            aria-label="Left fist animal"
          >
            {ANIMALS.map((animal) => (
              <option key={animal.id} value={animal.id}>
                {animal.label}
              </option>
            ))}
          </select>
          <div className="animalBadge">{selected.left.icon}</div>
          <button onClick={() => hitWith("left")}>Punch Left</button>
        </div>

        <div className={`person ${activePunch ? "isHit" : ""}`}>
          <div className="head">😀</div>
          <div className="body">🧍</div>
          <p>
            Target: <strong>{personName || "Unknown"}</strong>
          </p>
          {activePunch && (
            <span className={`impact ${activePunch}`}>
              {activePunch === "left" ? selected.left.icon : selected.right.icon} POW!
            </span>
          )}
        </div>

        <div className="fistCard">
          <h2>Right Fist ✊</h2>
          <select
            value={rightAnimal}
            onChange={(e) => setRightAnimal(e.target.value)}
            aria-label="Right fist animal"
          >
            {ANIMALS.map((animal) => (
              <option key={animal.id} value={animal.id}>
                {animal.label}
              </option>
            ))}
          </select>
          <div className="animalBadge">{selected.right.icon}</div>
          <button onClick={() => hitWith("right")}>Punch Right</button>
        </div>
      </section>
    </main>
  );
}

export default App;
