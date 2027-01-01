const PHOTO_FOLDER = "photos/";                 // name of the folder with your pictures
const EXTENSIONS = ["jpg", "jpeg", "png", "JPG", "JPEG", "PNG"];
// tries each ending in turn, and removes the picture only if none of them exist
function nextType(img) {
  const i = +img.dataset.try + 1;
  if (i >= EXTENSIONS.length) return img.remove();
  img.dataset.try = i;
  img.src = img.dataset.base + EXTENSIONS[i];
}
const pic = f => {
  const base = PHOTO_FOLDER + f.replace(/\.(jpe?g|png)$/i, "");
  return `${f}<img class="fill" src="${base}.jpg" data-base="${base}." data-try="0" alt="" onerror="nextType(this)">`;
};
const at_ = o => `left:${o.x}%;top:${o.y}%`;
function spread(n) {
  const p = PAGES[n];
  let h = p.photos.map(o => `<div class="photo" style="${at_(o)};width:${o.w}%;height:${o.h}%">${pic(o.src)}</div>`).join("");
  if (p.film) {
    const o = p.film, f = { ...o, x: o.x - Math.tan(o.angle * Math.PI / 180) * (50 - o.y) * 0.59, y: 50, h: 130 }, frames = f.photos.map(s => `<div class="frame"><div>${pic(s)}</div></div>`).join("");
    h += `<div class="film" style="${at_(f)};width:${f.w}%;height:${f.h}%;rotate:${f.angle}deg"><div class="reel" style="animation-duration:${f.seconds * 2}s">${frames.repeat(4)}</div></div>`;
  }
  h += `<img class="art" src="page${p.art || n + 1}.webp" alt="">`;
  h += `<div class="vinyl" style="${at_(p.vinyl)};width:${p.vinyl.d}%"></div>`;
  h += p.text.map(t => `<div class="text ${t.style}" style="${at_(t)};width:${t.w}%;font-size:${t.size}cqw">${t.words}</div>`).join("");
  return `<div class="spread" data-page="${n}">${h}</div>`;
}

const book = document.getElementById("book"), total = PAGES.length;
book.innerHTML = PAGES.map((p, n) => `<div class="sheet ${n ? "" : "cover"}" style="z-index:${total - n}">${spread(n)}</div>`).join("");
const sheets = [...book.querySelectorAll(".sheet")];

// moving film tape on the cover: change the photo names here
const coverFilm = ["c1.jpg", "c2.jpg", "c3.jpg", "c4.jpg"].map(f => `<div>${pic(f)}</div>`).join("");
book.querySelector(".cover .spread").insertAdjacentHTML("beforeend",
  `<div class="tape"><div class="track">${coverFilm.repeat(4)}</div></div>`);

// ===== floating book and sparkles =====
const stage = document.createElement("div");
stage.className = "stage";
book.before(stage);
stage.append(book);
for (let i = 0; i < 45; i++) {
  const s = document.createElement("span"), size = 2 + Math.random() * 4;
  s.className = "spark";
  s.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-duration:${6 + Math.random() * 8}s;animation-delay:-${Math.random() * 14}s`;
  document.body.append(s);
}

// ===== ENDING: change the gold message here =====
const finale = document.createElement("div");
finale.className = "finale";
finale.innerHTML = `<p>For all the versions of you,<br>the little girl, the daughter, our sister, the friend, and the woman you’re becoming.</p><p>I’ll always be glad I got to grow up with you. ♡</p><h1>HAPPY BIRTHDAY, ATE.</h1>`;
for (let i = 0; i < 40; i++)
  finale.insertAdjacentHTML("beforeend", `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;font-size:${10 + Math.random() * 18}px;animation-delay:-${Math.random() * 2}s">✦</i>`);
document.body.append(finale);

// ===== card turning =====
let at = 0, busy = false, ending = false;
function showCard() {
  book.classList.toggle("open", at > 0);
  sheets.forEach((s, i) => {
    s.classList.toggle("current", i === at);
    s.classList.toggle("gone", i < at);
  });
}
function turn(d) {
  if (ending || busy || document.querySelector(".reader.show")) return;
  if (d > 0 && at === total - 1) {              // last card: close, vanish, gold message
    ending = true;
    at = 0;
    showCard();
    setTimeout(() => stage.classList.add("gone"), 1200);
    setTimeout(() => finale.classList.add("show"), 2400);
    return;
  }
  if (at + d < 0 || at + d >= total) return;
  busy = true;
  at += d;
  showCard();
  setTimeout(() => busy = false, 650);
}
showCard();
book.onclick = e => {
  const r = book.getBoundingClientRect();
  turn(at === 0 || e.clientX > r.left + r.width / 2 ? 1 : -1);
};
addEventListener("keydown", e => { if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); });
finale.onclick = () => {                        // tap to read the book again
  finale.classList.remove("show");
  stage.classList.remove("gone");
  ending = false;
};

// ===== MUSIC PLAYER: put your song file names here =====
const songs = ["song.mp3", "song2.mp3", "song3.mp3"];
const audio = new Audio(songs[0]);
let song = 0;
// per page: bar left, bar right, bar height, previous, play, next, button height (from the artwork)
const spots = {1:[1065,1276,255,1106,1172,1235,286], 2:[1143,1290,340,1172,1219,1265,359], 3:[1122,1283,343,1154,1204,1253,365],
               4:[1143,1290,351,1171,1219,1266,372], 5:[1115,1276,353,1147,1194,1241,376]};
book.querySelectorAll(".spread").forEach(s => {
  const n = +s.dataset.page, p = spots[n];
  if (!p) return;
  const [top, h] = n === 1 ? [77, 768] : n < 4 ? [216, 492] : [228, 468];
  const X = v => (v - 3) / 13.02, Y = v => (v - top) / h * 100;
  const btn = (act, x, label) => `<button class="ctl ${act}" data-act="${act}" aria-label="${act}" style="left:${X(x)}%;top:${Y(p[6])}%">${label}</button>`;
  s.insertAdjacentHTML("beforeend",
    `<div class="ctl bar" data-act="seek" style="left:${X(p[0])}%;top:${Y(p[2])}%;width:${X(p[1]) - X(p[0])}%"><i></i></div>` +
    btn("prev", p[3], "⏮\uFE0E") + btn("play", p[4], "") + btn("next", p[5], "⏭\uFE0E"));
});
function play() { audio.play().catch(() => {}); }
function change(d) { song = (song + d + songs.length) % songs.length; audio.src = songs[song]; play(); }
audio.onended = () => change(1);
audio.onplay = audio.onpause = () => book.classList.toggle("playing", !audio.paused);
audio.ontimeupdate = () => book.querySelectorAll(".bar i").forEach(i => i.style.left = (audio.currentTime / audio.duration * 100 || 0) + "%");

let started = false;
book.addEventListener("click", e => {
  const c = e.target.closest(".ctl");
  if (!c) { if (!started) { started = true; play(); } return; }   // song starts when she opens the book
  e.stopPropagation();                                            // don't turn the page
  const act = c.dataset.act;
  if (act === "play") audio.paused ? play() : audio.pause();
  if (act === "prev") change(-1);
  if (act === "next") change(1);
  if (act === "seek" && audio.duration) {
    const r = c.getBoundingClientRect();
    audio.currentTime = (e.clientX - r.left) / r.width * audio.duration;
  }
}, true);

// ===== PHOTO DOME (after the gold message) =====
const TOTAL_PHOTOS = 80;
const first24 = [
  "c1", "c2", "c3", "c4", "page2-1", "page2-2", "page3-1",
  "film3-1", "film3-2", "film3-3", "film3-4", "film3-5", "film3-6",
  "page4-1", "page4-2", "page4-3", "page5-1",
  "film5-1", "film5-2", "film5-3", "film5-4", "film5-5", "film5-6", "page6-1"
].map(n => n + ".jpg");
const photos = [...first24];
for (let n = 25; n <= TOTAL_PHOTOS; n++) photos.push(`photo${n}.jpg`);

const dome = document.createElement("div");
dome.className = "dome";
dome.innerHTML = `<div class="globe"></div><button class="again">Read again ↺</button><div class="zoom"><img alt=""></div>`;
document.body.append(dome);
const globe = dome.querySelector(".globe"), zoom = dome.querySelector(".zoom");

// photos wrap all around the viewer, so they fill the whole screen
const STEP = 15;                                 // smaller number = smaller photos
const tiles = [];
let next = 0;
// negative angles are above her, -90 is the very top of the dome
for (let lat = -90; lat <= 45; lat += STEP) {
  const count = Math.max(1, Math.floor(360 / STEP * Math.cos(lat * Math.PI / 180) + 0.001));
  for (let col = 0; col < count; col++) {
    const src = photos[next++ % photos.length], tile = document.createElement("div");
    tile.className = "tile";
    tile.dataset.src = src;
    tile.innerHTML = pic(src);
    globe.append(tile);
    tiles.push({ el: tile, lat, lon: col * 360 / count });
  }
}

let depth = 0;
function sizeDome() {
  depth = Math.max(innerWidth * 0.43, innerHeight * 0.56);
  dome.style.perspective = depth + "px";
  const size = 2 * depth * Math.tan(STEP / 2 * Math.PI / 180) * 0.92;
  tiles.forEach(({ el, lat, lon }) => {
    el.style.width = el.style.height = size + "px";
    el.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`;
    el.style.transform = `rotateY(${lon}deg) rotateX(${lat}deg) translateZ(${-depth}px)`;
  });
}
sizeDome();
addEventListener("resize", sizeDome);

// spinning, dragging, and tapping a photo to enlarge it
let spin = 0, tilt = 0, drag = null;
function closeZoom() { zoom.classList.remove("show"); dome.classList.remove("zoomed"); }
(function frame() {
  if (!drag && !zoom.classList.contains("show")) spin += 0.06;
  globe.style.transform = `translateZ(${depth}px) rotateX(${tilt}deg) rotateY(${spin}deg)`;
  requestAnimationFrame(frame);
})();
dome.addEventListener("pointerdown", e => {
  if (e.target.closest(".again, .zoom")) return;
  drag = { x: e.clientX, y: e.clientY, moved: 0, tile: e.target.closest(".tile") };
});
addEventListener("pointermove", e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  spin -= dx * 0.08;
  tilt = Math.max(-10, Math.min(40, tilt + dy * 0.2));   // 40 = how far up she can look
  drag.moved += Math.abs(dx) + Math.abs(dy);
  drag.x = e.clientX; drag.y = e.clientY;
});
addEventListener("pointerup", () => {
  if (drag && drag.moved < 8 && drag.tile && drag.tile.querySelector("img")) {
    zoom.querySelector("img").src = drag.tile.querySelector("img").src;
    zoom.classList.add("show");
    dome.classList.add("zoomed");            // puts the photo in front of the message
  }
  drag = null;
});
addEventListener("pointercancel", () => drag = null);
zoom.onclick = closeZoom;

// the photos appear together with the gold message
new MutationObserver(() => {
  if (finale.classList.contains("show")) dome.classList.add("show");
}).observe(finale, { attributes: true, attributeFilter: ["class"] });
dome.querySelector(".again").onclick = () => {
  closeZoom();
  dome.classList.remove("show");
  finale.classList.remove("show");
  stage.classList.remove("gone");
  tilt = 0;
  ending = false;
};
finale.onclick = null;

// ===== THE LETTERS (one per inside page; a blank line starts a new paragraph) =====
// **two stars** around words makes them bold
const LETTERS = [
{ title: "To the first baby, the first daughter, and our forever Ate,", body: `
Before I became your sister, you were already someone else's answered prayer. You were the first little person our parents held, the first one who made them experience what it meant to become a mother and a father, and the first child who gave them a whole new reason to love life differently.

I sometimes wonder what it must have been like for them to watch you grow. From being their little girl who needed to be carried everywhere to becoming the Ate who can now help them, look after things, and be someone they can depend on. You've grown into someone who gives so much to our family, and I hope you know that all those little things you do never go unnoticed.

I know being the eldest isn't always easy. Sometimes, it means having to understand things first, being expected to know better, and carrying responsibilities that your younger siblings might not fully understand. Maybe there are times when you also wish someone would take care of you, ask if you're okay, or let you be the little girl you once were.

But I hope you never feel like you always have to be strong just because you're the eldest. You are still our daughter. You are still allowed to get tired, to make mistakes, to ask for help, and to be taken care of.

And although I may not always say it, I'm proud of you. Not just because of what you accomplish, but because of the person you've become and the daughter you've been to our parents.

If there's one thing I hope you never forget, it's that you don't have to do anything extraordinary to make them proud. You already made their world a little more beautiful simply by being their first baby.

And to me, you'll always be the Ate who came first, the daughter who made me have an Ate, and someone our family will forever be grateful for.

**With love,**
Your little sister ♡

**A message from Mama 💌**

Happy birthday to my eldest princess!💖🎂
May God continue to guide your steps, bless you with good health, happiness, wisdom, and success in everything you do. 💖
Keep shining and never forget that we're always here for you and cheers you!💕 Enjoy your special day🎉🎂💕

* mama` },

{ title: "To my sister, who is also someone's favorite friend,", body: `
I may not know every little detail about how you are when you're with your friends. I don't know all the conversations you share, the inside jokes you laugh about, or every memory you've made together. But one thing I do know is that you must be doing something right to have people who continue to stay by your side.

I've seen you build friendships since high school, and even now that you're in college, you still have people around you who make life a little more fun. And from the little things I've witnessed, I can tell that you're someone who knows how to be a friend. Someone who shares laughter, makes memories, and allows people to be themselves around her.

I hope you never take those friendships for granted, and I hope they never become just another chapter that you eventually have to leave behind. I hope you all get to experience more birthdays, random conversations, spontaneous plans, late-night laughter, and all those ordinary moments that somehow become the best memories.

I hope those friendships last. I hope that even when you all get busier, graduate, find jobs, and start living different lives, you still find your way back to those conversations. I hope you never run out of things to laugh about, and I hope that years from now, you can still call each other and laugh just as loudly as you do today.

Because life is already full of changes, and having people who make you feel like yourself is something worth holding on to.

And as your sister, I hope you continue to find people who treat you with the same sincerity and happiness that you bring into their lives.

May you always have friends who stay, laughter that never gets old, and memories that make you smile even after the moment has passed.

**Keep laughing, keep making memories, and never lose those people who make life a little brighter.**

With love,-
ay char, naa pa


**A message from a friend**

Hellooo, girll! Happy birthdayyy! I hope you enjoy your dayyy. Thank you for being the best friend that you are. Continue bringing that bubbly personality to the people around you. Always remember that you deserve all the good things in life. Wishing you more happiness to come. Happy birthdaaay again!

-??? `
},

{ title: "To my favorite person to annoy,", body: `
Being only a year apart from you meant that growing up, we were almost always together. We went through so many things side by side, attended the same schools, shared little moments, and made memories that I probably didn't realize would become so precious to me as we got older.

Of course, having you as a sister isn't always easy. You can be so maldita sometimes, and I'm sure you could say the same about me. We have our little arguments, annoy each other, and probably get on each other's nerves more often than we'd like to admit. But that's just part of being us, I guess.

There's actually something I've never really told you. Every time you graduate and move on to another school, I feel a little sad. I may not show it, and I may even act like it's nothing, but a part of me always feels like I'm being left behind. I got so used to having you around that the thought of going to school without you never really felt the same. I was happy for you, of course, but I also knew that another little part of our childhood was changing.

And then there's you, who rarely cries over the things you'd expect, but somehow gets emotional over movies and books. You can be so difficult to read sometimes, yet the smallest fictional story can make you cry. And don't even get me started on how you spoil stories for me. I don't know why you enjoy telling me what happens before I even get the chance to experience it myself!

But honestly, those are the little things about you that I know I'll miss someday. The annoying habits, the random conversations, the laughter, and even the moments when we do nothing but exist in the same room.

And speaking of being together, I especially want to thank you for something.

When I first entered college, being away from home and having to face a city full of unfamiliar places and unfamiliar people terrified me. Everything felt so new, and I wasn't sure how I would adjust to a life that was so different from what I was used to. But knowing that you were there made everything a little less frightening.

I didn't have to feel like I was completely alone because I had you. Someone familiar in a place where almost everything felt unfamiliar. Someone I could turn to, someone who understood where I came from, and someone who made a big, unfamiliar world feel a little more like home.

You probably didn't realize how much comfort that gave me, but it meant more than I could ever explain.

So, thank you. Thank you for being my Ate, for growing up alongside me, and for making so many unfamiliar things feel less scary. Thank you for being someone I can share this life with, even when we don't always get along.

We're growing up, and I know there will come a time when we won't be together as often as we used to. But I hope that even when life gets busy and we find ourselves on different paths, we'll never become strangers to each other.

I'll always be that one-year-younger girl who grew up following you around, getting annoyed by you, and secretly looking up to you.

And if I could go back and choose again, I'd still want you as my Ate. Every single time.

**I love you, even when you're being maldita.**

Your forever little sister ♡` },

{ title: "To my sister, with a whole life ahead of her,", body: `
I hope that as you grow older, you never lose the part of you that dreams.

I hope you continue to imagine a life beyond the one you have today. A life filled with places you've always wanted to visit, things you've always wanted to try, and accomplishments that once seemed too far away to reach.

I know that growing up comes with so many expectations. There are things we want to achieve, responsibilities we have to face, and moments when it feels like we're supposed to have everything figured out. But I hope you don't put too much pressure on yourself to get everything right.

You don't have to have your entire life planned out. You don't have to reach every milestone at the same time as everyone else. And you certainly don't have to prove to anyone that you're doing well.

Take your time. Enjoy the little things. Make mistakes, learn from them, and don't be afraid to start again whenever you need to.

I hope you get to experience the kind of happiness that doesn't come from simply achieving something, but from waking up one day and realizing that you genuinely love the life you've built.

I hope you get to see the world, discover new things about yourself, and become someone your younger self would be excited to meet.

And when things don't go according to plan, I hope you remember that a delayed dream isn't necessarily a lost one. There is still so much time, so much life, and so many beautiful possibilities waiting for you.

I'll always be here, cheering for you, celebrating your little victories, and reminding you how far you've come whenever you forget.

I can't promise that everything will always be easy, but I hope you never have to face the difficult days thinking that you have no one beside you.

So dream big, my Ate. Go after the things that make your heart happy. Build a life that feels like yours, not one that simply meets everybody else's expectations.

And wherever those dreams take you, I hope you never forget that you will always have a little sister who is incredibly proud of you.

**Here's to everything you have yet to become and all the beautiful things still waiting for you.**

Always rooting for you,
Your little sister ♡` },

{ title: "To you, simply you,", body: `
After writing all these letters, I realized that there are so many things I want to tell you that I don't usually get the chance to say.

I am proud of you. I'm proud of the daughter you've become to our parents, the Ate you've been to me and our brother, the friend you are to the people around you, and the person you're still becoming.

I hope you know that you don't always have to be the responsible eldest, the dependable daughter, or the older sister who seems to have everything under control. You can be silly, you can be vulnerable, you can cry over your favorite books and movies, and you can have days when you don't feel like doing anything at all. You don't always have to be the strong one.

I hope you continue to surround yourself with people who make you happy. I hope your friendships stay, your dreams come closer, and your days become filled with more reasons to smile. I hope life gives you opportunities to experience things you've never imagined and allows you to become the person you've always wanted to be.

And when life gets difficult, I hope you remember that you have a family waiting for you, parents who will always see you as their little girl, and a sister who will always be on your side.

I know we're growing older, and things won't always be the way they used to be. We won't always spend every day together, or have the same little routines. But I hope growing up never makes us forget the little girls we once were, the ones who had each other through so many firsts.

If there's one thing I'm certain of, it's that I'm incredibly lucky to have you. Out of all the people I could have met in this lifetime, I got to grow up with you. And I don't think I could ever ask for a better person to call my sister.

So, happy birthday, Ate!

May this new chapter of your life be kinder to you. May you receive the same happiness you bring to others, and the same comfort you've given me without even realizing it.

I hope you never become too busy growing up that you forget to enjoy being young. I hope you laugh until your stomach hurts, cry over another movie even though you know exactly what's coming, make more memories with your friends, and continue being your wonderfully maldita self.

And lastly, thank you for being my sister. Thank you for being there when I needed someone familiar in an unfamiliar place. Thank you for making growing up a little less lonely and life a little less scary.

I may not say it every day, and I may not always show it, but I love you more than you probably know.

**Happy birthday to my first friend, my forever Ate, and one of the best parts of my life.**

No matter how old we get, I'll always be your little sister.

**I love you, always. ♡**` }
];

const letterHTML = l => `<h2>${l.title}</h2>` + l.body.trim().split(/\n\s*\n/)
  .map(p => `<p>${p.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>")}</p>`).join("");

// big letter view, for easier reading
const reader = document.createElement("div");
reader.className = "reader";
reader.innerHTML = `<div class="paper"></div><button>Close ✕</button>`;
document.body.append(reader);
const closeReader = () => reader.classList.remove("show");
reader.querySelector("button").onclick = closeReader;
reader.onclick = e => { if (e.target === reader) closeReader(); };

sheets.forEach((sheet, n) => {
  const letter = LETTERS[n - 1];
  if (!letter) return;                                   // the cover keeps its own text
  const page = sheet.querySelector(".spread");
  PAGES[n].text.forEach((t, i) => {                      // hide the old left-side words
    if (t.x < 48) page.querySelectorAll(".text")[i].dataset.old = "";
  });
  page.querySelectorAll("[data-old]").forEach(el => el.remove());
  const box = document.createElement("div");
  box.className = "letter";
  box.innerHTML = `<span class="hint">tap to read bigger ⤢</span>` + letterHTML(letter);
  box.onclick = e => {
    e.stopPropagation();                                 // don't turn the page
    reader.querySelector(".paper").innerHTML = letterHTML(letter);
    reader.classList.add("show");
    reader.querySelector(".paper").scrollTop = 0;
  };
  page.append(box);
});
// ===== song length in the middle of each vinyl =====
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const labels = [...book.querySelectorAll(".vinyl")].map(v => {
  const label = document.createElement("div");
  label.className = "duration";
  label.style.left = v.style.left;
  label.style.top = v.style.top;
  label.textContent = "--:--";
  v.after(label);
  return label;
});
const showLength = () => labels.forEach(l =>
  l.textContent = Number.isFinite(audio.duration) ? clock(audio.duration) : "--:--");
audio.addEventListener("durationchange", showLength);
audio.addEventListener("emptied", showLength);
showLength();