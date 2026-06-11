import { useState, useRef, useEffect } from "react";

const WA_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#25D366" d="M12 2C6.48 2 2 6.48 2 12c0 1.85.51 3.58 1.39 5.06L2 22l4.98-1.37C8.42 21.48 10.15 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z"/><path fill="#fff" d="M17.5 14.85c-.3-.15-1.77-.87-2.04-.97s-.47-.15-.67.15-.77.97-.94 1.17-.35.22-.65.07-1.26-.46-2.34-1.43c-.87-.76-1.45-1.7-1.62-1.99s-.02-.45.13-.59c.13-.13.3-.34.45-.51s.2-.3.3-.5.05-.38-.02-.53c-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.79.37-.27.3-1.03 1-1.03 2.45s1.06 2.84 1.2 3.04c.15.2 2.07 3.17 5.02 4.44.7.3-1.25.5 1.66.56.83.03 1.65-.28 2.25-.78.66-.56.7-1.1.62-1.52z"/></svg>`;
const WA_URL = "data:image/svg+xml;base64," + btoa(WA_SVG);

const THEMES = [
  { id: "noir",   name: "Noir",   bg: "#000000", text: "#ffffff", accent: "#ffffff" },
  { id: "violet", name: "Violet", bg: "#07021a", text: "#e8d5ff", accent: "#9b5de5" },
  { id: "rouge",  name: "Rouge",  bg: "#0d0005", text: "#ffe0e8", accent: "#ff4d6d" },
  { id: "or",     name: "Or",     bg: "#090700", text: "#fff5cc", accent: "#ffd700" },
  { id: "bleu",   name: "Bleu",   bg: "#020a18", text: "#cce8ff", accent: "#4fc3f7" },
];

const FONTS = [
  { id: "bebas",    name: "Bebas Neue",       canvas: "900 {sz}px 'Bebas Neue', Impact, sans-serif" },
  { id: "montserrat", name: "Montserrat",     canvas: "800 {sz}px 'Montserrat', Arial, sans-serif" },
  { id: "poppins",  name: "Poppins",          canvas: "700 {sz}px 'Poppins', Arial, sans-serif" },
  { id: "dancing",  name: "Dancing Script",   canvas: "700 {sz}px 'Dancing Script', cursive" },
  { id: "playfair", name: "Playfair Display", canvas: "700 {sz}px 'Playfair Display', Georgia, serif" },
  { id: "oswald",   name: "Oswald",           canvas: "600 {sz}px 'Oswald', Arial Narrow, sans-serif" },
];

export default function App() {
  const [message, setMessage]       = useState("Si le monde est contre toi, alors je serais contre le monde car à mes yeux tu restera ma personne préférée");
  const [channelName, setChannelName] = useState("Night Mood 🌙");
  const [image, setImage]           = useState(null);
  const [theme, setTheme]           = useState(THEMES[0]);
  const [font, setFont]             = useState(FONTS[0]);
  const [italic, setItalic]         = useState(false);
  const [fontSize, setFontSize]     = useState(46);
  const [fontsOk, setFontsOk]       = useState(false);
  const canvasRef = useRef(null);
  const W = 600, H = 750;

  /* ── Chargement des polices ── */
  useEffect(() => {
    const link = document.createElement("link");
    link.rel  = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@800&family=Poppins:wght@700&family=Dancing+Script:wght@700&family=Playfair+Display:ital,wght@0,700;1,700&family=Oswald:wght@600&display=swap";
    document.head.appendChild(link);
    link.onload = () => document.fonts.ready.then(() => setFontsOk(true));
    setTimeout(() => setFontsOk(true), 2500); // fallback
  }, []);

  /* ── Dessin canvas ── */
  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = W; canvas.height = H;

    // Fond
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);

    // Lueur douce en haut
    const glow = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, 380);
    glow.addColorStop(0, theme.accent + "22");
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    const fontStr = (sz) =>
      (italic ? "italic " : "") + font.canvas.replace("{sz}", sz);

    // ── TEXTE PRINCIPAL ──
    ctx.font = fontStr(fontSize);
    ctx.fillStyle = theme.text;
    ctx.textAlign = "center";
    ctx.shadowColor = theme.accent + "66";
    ctx.shadowBlur = 14;

    const words = message.split(" ");
    const lines = [];
    let line = "";
    const maxW = W - 72;
    for (const w of words) {
      const t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW) { lines.push(line); line = w; }
      else line = t;
    }
    if (line) lines.push(line);

    const lh = fontSize * 1.42;
    const textTop = 72;
    lines.forEach((l, i) => ctx.fillText(l, W / 2, textTop + i * lh));
    ctx.shadowBlur = 0;

    // Séparateur
    const sepY = textTop + lines.length * lh + 20;
    const lg = ctx.createLinearGradient(W / 2 - 70, sepY, W / 2 + 70, sepY);
    lg.addColorStop(0, "transparent");
    lg.addColorStop(0.5, theme.accent + "99");
    lg.addColorStop(1, "transparent");
    ctx.strokeStyle = lg;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 70, sepY);
    ctx.lineTo(W / 2 + 70, sepY);
    ctx.stroke();

    // ── IMAGE ──
    const renderBranding = () => {
      const waImg = new window.Image();
      waImg.onload = () => {
        // Mesures
        ctx.font = "bold 14px Arial";
        const nameW   = ctx.measureText(channelName).width;
        const iconSz  = 22;
        const badgeR  = 9;
        const gap     = 7;
        const pad     = 16; // marge droite

        // Positions calculées depuis la droite
        // ordre gauche→droite : [icon] [name] [badge]
        const totalW = iconSz + gap + nameW + gap + badgeR * 2;
        const x0 = W - pad - totalW; // x départ icône WA

        const midY = 28; // centre vertical du bloc

        // Logo WhatsApp
        ctx.drawImage(waImg, x0, midY - iconSz / 2, iconSz, iconSz);

        // Nom de la chaîne
        ctx.font = "bold 14px Arial";
        ctx.fillStyle = theme.text;
        ctx.textAlign = "left";
        ctx.globalAlpha = 0.92;
        ctx.fillText(channelName, x0 + iconSz + gap, midY + 5);
        ctx.globalAlpha = 1;

        // Badge bleu ✓
        const bx = x0 + iconSz + gap + nameW + gap + badgeR;
        const by = midY;
        ctx.save();
        const bg = ctx.createRadialGradient(bx - 2, by - 2, 0, bx, by, badgeR);
        bg.addColorStop(0, "#64b5f6");
        bg.addColorStop(1, "#1565c0");
        ctx.fillStyle = bg;
        ctx.shadowColor = "#2196f3";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = badgeR * 0.28;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(bx - badgeR * 0.44, by + badgeR * 0.05);
        ctx.lineTo(bx - badgeR * 0.05, by + badgeR * 0.42);
        ctx.lineTo(bx + badgeR * 0.44, by - badgeR * 0.32);
        ctx.stroke();
        ctx.restore();
      };
      waImg.src = WA_URL;
    };

    if (image) {
      const img = new window.Image();
      img.onload = () => {
        const maxH = H * 0.46;
        const scale = Math.min(maxH / img.height, W / img.width);
        const iw = img.width * scale, ih = img.height * scale;
        ctx.drawImage(img, (W - iw) / 2, H - ih - 8, iw, ih);
        renderBranding();
      };
      img.src = image;
    } else {
      ctx.fillStyle = theme.accent + "10";
      ctx.beginPath(); ctx.ellipse(W/2, H-105, 85, 155, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = theme.accent + "15";
      ctx.beginPath(); ctx.arc(W/2, H-290, 52, 0, Math.PI*2); ctx.fill();
      ctx.font = "13px Arial";
      ctx.fillStyle = theme.text + "30";
      ctx.textAlign = "center";
      ctx.fillText("Ajoute ton image anime ici", W/2, H-55);
      renderBranding();
    }
  };

  useEffect(() => { draw(); }, [message, channelName, image, theme, font, italic, fontSize, fontsOk]);

  const handleImg = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => setImage(ev.target.result);
    r.readAsDataURL(f);
  };

  const download = () => {
    draw();
    setTimeout(() => {
      const a = document.createElement("a");
      a.download = "night-mood.png";
      a.href = canvasRef.current.toDataURL("image/png");
      a.click();
    }, 300);
  };

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(160deg,#050508,#0a0515)", color:"#fff", fontFamily:"Arial,sans-serif", display:"flex", flexDirection:"column", alignItems:"center", padding:"24px 16px", gap:24 }}>

      {/* HEADER */}
      <div style={{ textAlign:"center" }}>
        <div style={{ fontSize:28, fontWeight:900, letterSpacing:6, background:"linear-gradient(90deg,#fff 0%,#9b5de5 55%,#4fc3f7 100%)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
          🌙 NIGHT MOOD
        </div>
        <div style={{ fontSize:10, color:"#333", marginTop:3, letterSpacing:3 }}>CRÉATEUR DE POSTS WHATSAPP</div>
      </div>

      <div style={{ display:"flex", gap:20, flexWrap:"wrap", justifyContent:"center", width:"100%", maxWidth:960 }}>

        {/* ── CONTRÔLES ── */}
        <div style={{ background:"linear-gradient(160deg,#0d0d1f,#0a0a18)", border:"1px solid #1a1a35", borderRadius:24, padding:22, width:270, display:"flex", flexDirection:"column", gap:16, boxShadow:"0 8px 40px #00000066" }}>

          {/* Message */}
          <div>
            <div style={{ fontSize:10, color:"#444", letterSpacing:2, marginBottom:7, fontWeight:"bold" }}>✍️  MESSAGE</div>
            <textarea value={message} onChange={e=>setMessage(e.target.value)} rows={5} style={{ width:"100%", boxSizing:"border-box", background:"#06060f", border:"1px solid #1e1e40", borderRadius:14, color:"#e0e0ff", padding:"10px 12px", fontSize:13, resize:"vertical", outline:"none", lineHeight:1.65, fontFamily:"inherit" }} />
          </div>

          {/* Nom chaîne */}
          <div>
            <div style={{ fontSize:10, color:"#444", letterSpacing:2, marginBottom:7, fontWeight:"bold" }}>🌙  NOM DE LA CHAÎNE</div>
            <input value={channelName} onChange={e=>setChannelName(e.target.value)} style={{ width:"100%", boxSizing:"border-box", background:"#06060f", border:"1px solid #1e1e40", borderRadius:14, color:"#e0e0ff", padding:"10px 12px", fontSize:13, outline:"none", fontFamily:"inherit" }} />
          </div>

          {/* Image */}
          <div>
            <div style={{ fontSize:10, color:"#444", letterSpacing:2, marginBottom:7, fontWeight:"bold" }}>🖼️  IMAGE ANIME</div>
            <label htmlFor="nm-img" style={{ display:"block", background: image?"#061806":"#06060f", border:`1.5px dashed ${image?"#25D366":"#2a2a55"}`, borderRadius:14, color:image?"#25D366":"#555", padding:"12px", cursor:"pointer", fontSize:13, textAlign:"center" }}>
              {image ? "✅ Image chargée — changer" : "📁 Appuyer pour choisir"}
            </label>
            <input id="nm-img" type="file" accept="image/*" onChange={handleImg} style={{ display:"none" }} />
            {image && <button onClick={()=>setImage(null)} style={{ marginTop:6, background:"transparent", border:"1px solid #ff4d6d44", borderRadius:10, color:"#ff4d6d", cursor:"pointer", fontSize:12, padding:"6px", width:"100%" }}>✕ Supprimer</button>}
          </div>

          {/* Thème */}
          <div>
            <div style={{ fontSize:10, color:"#444", letterSpacing:2, marginBottom:8, fontWeight:"bold" }}>🎨  THÈME</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
              {THEMES.map(t => (
                <button key={t.id} onClick={()=>setTheme(t)} style={{ background: t.bg==="#000000"?"#111":t.bg, color:t.text, border: theme.id===t.id?`2px solid ${t.accent}`:"2px solid #1e1e40", borderRadius:12, padding:"7px 12px", cursor:"pointer", fontSize:12, fontWeight:"bold", boxShadow: theme.id===t.id?`0 0 12px ${t.accent}55`:"none" }}>
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {/* Police */}
          <div>
            <div style={{ fontSize:10, color:"#444", letterSpacing:2, marginBottom:8, fontWeight:"bold" }}>🔤  POLICE</div>
            <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
              {FONTS.map(f => (
                <button key={f.id} onClick={()=>setFont(f)} style={{ background: font.id===f.id?"#150f2e":"#06060f", border: font.id===f.id?"1px solid #9b5de5":"1px solid #1a1a35", borderRadius:12, color: font.id===f.id?"#d4b8ff":"#555", padding:"9px 14px", cursor:"pointer", textAlign:"left", fontSize:15, fontFamily: f.id==="bebas"?"Impact, sans-serif": f.id==="dancing"?"cursive": f.id==="playfair"?"Georgia, serif":"Arial, sans-serif", fontWeight:"bold", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span>{f.name}</span>
                  {font.id===f.id && <span style={{ fontSize:9, color:"#9b5de5", fontFamily:"Arial" }}>✓ ACTIF</span>}
                </button>
              ))}
            </div>
            <button onClick={()=>setItalic(!italic)} style={{ marginTop:6, background: italic?"#150f2e":"#06060f", border: italic?"1px solid #9b5de5":"1px solid #1a1a35", borderRadius:12, color: italic?"#d4b8ff":"#555", padding:"8px 14px", cursor:"pointer", fontSize:13, fontStyle:"italic", width:"100%" }}>
              Italique {italic?"✓ ON":"OFF"}
            </button>
          </div>

          {/* Taille */}
          <div>
            <div style={{ fontSize:10, color:"#444", letterSpacing:2, marginBottom:6, fontWeight:"bold" }}>📏  TAILLE — {fontSize}px</div>
            <input type="range" min={22} max={64} value={fontSize} onChange={e=>setFontSize(+e.target.value)} style={{ width:"100%", accentColor:"#9b5de5" }} />
          </div>

          {/* Télécharger */}
          <button onClick={download} style={{ background:"linear-gradient(135deg,#9b5de5,#5a0aab)", border:"none", borderRadius:16, color:"#fff", padding:15, fontSize:14, fontWeight:"bold", cursor:"pointer", letterSpacing:1, boxShadow:"0 6px 24px #9b5de566" }}>
            ⬇️ TÉLÉCHARGER
          </button>
        </div>

        {/* ── APERÇU ── */}
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>
          <div style={{ fontSize:10, color:"#2a2a55", letterSpacing:3, fontWeight:"bold" }}>APERÇU EN DIRECT</div>
          <div style={{ padding:3, background:"linear-gradient(135deg,#9b5de5,#4fc3f7)", borderRadius:22, boxShadow:"0 10px 50px #9b5de533" }}>
            <canvas ref={canvasRef} style={{ borderRadius:20, display:"block", width:300, height:375 }} />
          </div>
          <div style={{ fontSize:10, color:"#2a2a55" }}>600 × 750 px</div>
        </div>

      </div>

      {/* Police preloader invisible */}
      <div style={{ position:"fixed", opacity:0, pointerEvents:"none", fontSize:1 }}>
        {FONTS.map(f => <span key={f.id} style={{ fontFamily: f.name }}>{f.name}</span>)}
      </div>
    </div>
  );
}
