function creeazaGenerator(samanta) {
  let stare = samanta;
  return () => {
    stare = (stare + 0x6d2b79f5) | 0;
    let t = Math.imul(stare ^ (stare >>> 15), 1 | stare);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function intervalMedie(valori, repetari = 5000, samanta = 2026) {
  const aleator = creeazaGenerator(samanta);
  const n = valori.length;
  const medii = [];

  for (let r = 0; r < repetari; r++) {
    let suma = 0;
    for (let i = 0; i < n; i++) {
      suma += valori[Math.floor(aleator() * n)];
    }
    medii.push(suma / n);
  }

  medii.sort((a, b) => a - b);
  return {
    medie: valori.reduce((total, valoare) => total + valoare, 0) / n,
    minim: medii[Math.floor(repetari * 0.025)],
    maxim: medii[Math.ceil(repetari * 0.975) - 1],
  };
}
