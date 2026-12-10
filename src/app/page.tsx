"use client";

import { FormEvent, useState } from "react";

type Bag = { id: number; name: string; occasion: string; emoji: string; color: string; items: string[] };

const starterBags: Bag[] = [
  { id: 1, name: "Beach weekend", occasion: "LONG WEEKEND · 4 ITEMS", emoji: "🕶️", color: "peach", items: ["Sunglasses", "SPF 50", "Linen shirt", "Swimwear"] },
  { id: 2, name: "Cabin escape", occasion: "MOUNTAINS · 6 ITEMS", emoji: "🏕️", color: "mint", items: ["Fleece", "Hiking socks", "Headlamp", "Thermos", "Rain shell", "Trail shoes"] },
  { id: 3, name: "City break", occasion: "WEEKEND · 5 ITEMS", emoji: "📷", color: "lavender", items: ["Camera", "Crossbody bag", "Walking shoes", "Charger", "Notebook"] },
];
const emojis = ["🧳", "🎒", "🏖️", "✈️", "🏕️", "🚲"];

export default function Home() {
  const [bags, setBags] = useState(starterBags);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [occasion, setOccasion] = useState("");
  const [items, setItems] = useState("");
  const [openBag, setOpenBag] = useState<number | null>(null);

  function createBag(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    const bagItems = items.split(",").map((item) => item.trim()).filter(Boolean);
    const newBag: Bag = {
      id: Date.now(),
      name: name.trim(),
      occasion: `${occasion || "NEW ADVENTURE"} · ${bagItems.length} ITEMS`,
      emoji: emojis[bags.length % emojis.length],
      color: ["blue", "butter", "rose"][bags.length % 3],
      items: bagItems,
    };
    setBags([newBag, ...bags]);
    setName(""); setOccasion(""); setItems(""); setShowForm(false);
  }

  return <main className="fridge-page">
    <header className="app-header"><a className="brand" href="#top"><span className="brand-icon">✳</span> bagready</a><span className="header-note">YOUR LITTLE TRAVEL CORNER</span><button className="profile-dot" aria-label="Guest profile">✿</button></header>
    <section className="welcome" id="top"><div><p className="kicker">A LITTLE PREP, A LOT MORE PLAY</p><h1>Where to next?</h1><p className="subtitle">Your favorite bags, right here on the fridge.</p></div><button className="add-button" onClick={() => setShowForm(true)}><span>＋</span><span className="add-label">Add a bag</span></button></section>
    <section className="fridge" aria-label="Your bag magnets"><div className="fridge-top"><span>✦ &nbsp;THE FRIDGE</span><span>{bags.length} MAGNETS</span></div><div className="magnet-board">{bags.map((bag, index) => <article className={`bag-magnet ${bag.color} tilt-${index % 4}`} key={bag.id}><span className="magnet-pin"/><button className="magnet-content" onClick={() => setOpenBag(openBag === bag.id ? null : bag.id)} aria-expanded={openBag === bag.id}><span className="bag-illustration">{bag.emoji}</span><span className="bag-name">{bag.name}</span><span className="bag-occasion">{bag.occasion}</span>{openBag === bag.id && <span className="item-list">{bag.items.length ? bag.items.map((item) => <span key={item}>✓ {item}</span>) : <span>No items yet</span>}</span>}</button><span className="tape"/></article>)}<button className="add-magnet" onClick={() => setShowForm(true)}><span>＋</span><strong>Pin a new bag</strong><small>Make room for adventure</small></button></div><div className="fridge-footer"><span>✿</span> GOOD THINGS ARE JUST AROUND THE CORNER <span>✿</span></div></section>
    <p className="page-foot">Made for the joy of getting there <span>♥</span></p>
    {showForm && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}><section className="create-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><button className="close-button" onClick={() => setShowForm(false)} aria-label="Close">×</button><p className="kicker">MAKE IT A MAGNET</p><h2 id="dialog-title">Pack a new bag</h2><p className="dialog-copy">Give this little kit a name. You can add things now or later.</p><form onSubmit={createBag}><label>Bag name<input autoFocus placeholder="e.g. Lake house weekend" value={name} onChange={(e) => setName(e.target.value)} required /></label><label>Occasion <span className="optional">(optional)</span><input placeholder="e.g. Long weekend" value={occasion} onChange={(e) => setOccasion(e.target.value)} /></label><label>What’s going in? <span className="optional">(separate with commas)</span><textarea placeholder="Sunglasses, book, sunscreen…" value={items} onChange={(e) => setItems(e.target.value)} rows={3}/></label><button className="submit-button" type="submit">Stick it on the fridge <span>↗</span></button></form></section></div>}
  </main>;
}
