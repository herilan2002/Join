const $ = (s) => document.querySelector(s);
const videoInput = $("#videoInput"), dropZone = $("#dropZone"), hiddenVideo = $("#hiddenVideo");
const analyzeButton = $("#analyzeButton"), exportButton = $("#exportButton"), clipGrid = $("#clipGrid");
const emptyState = $("#emptyState"), fileStatus = $("#fileStatus"), countInput = $("#countInput");
let sourceFile = null, sourceUrl = null, duration = 0, clips = [];

countInput.addEventListener("input", () => $("#countOutput").textContent = `${countInput.value} clip`);
videoInput.addEventListener("change", (e) => loadFile(e.target.files[0]));
["dragenter","dragover"].forEach(type => dropZone.addEventListener(type, e => { e.preventDefault(); dropZone.classList.add("dragging"); }));
["dragleave","drop"].forEach(type => dropZone.addEventListener(type, e => { e.preventDefault(); dropZone.classList.remove("dragging"); }));
dropZone.addEventListener("drop", e => loadFile(e.dataTransfer.files[0]));
hiddenVideo.addEventListener("loadedmetadata", () => { duration = hiddenVideo.duration; analyzeButton.disabled = false; });

function loadFile(file) {
  if (!file || !file.type.startsWith("video/")) return toast("Pilih file video yang valid.");
  sourceFile = file; if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  sourceUrl = URL.createObjectURL(file); hiddenVideo.src = sourceUrl;
  fileStatus.textContent = `${file.name} • memuat metadata...`;
  hiddenVideo.onloadedmetadata = () => { duration = hiddenVideo.duration; fileStatus.textContent = `${file.name} • ${formatTime(duration)}`; analyzeButton.disabled = false; };
}

analyzeButton.addEventListener("click", () => {
  if (!sourceFile || !duration) return;
  analyzeButton.disabled = true; analyzeButton.innerHTML = "<span>◌</span> Menganalisis...";
  setTimeout(() => {
    const count = Number(countInput.value), segment = Math.max(4, duration / (count + 1));
    const style = $("#styleSelect").value;
    clips = Array.from({length: count}, (_, i) => {
      const start = Math.min(Math.max(0, duration - 3), i * segment + segment * .35);
      const length = Math.min(clipLength(style), Math.max(3, duration - start));
      return { id:i+1, start, end:Math.min(duration, start + length), score: Math.max(82, 97 - i * 3), title: titles(style)[i % 3], tags: tags(style), subtitle: $("#subtitleToggle").checked };
    });
    renderClips(); analyzeButton.disabled = false; analyzeButton.innerHTML = "<span>✦</span> Analisis ulang";
    exportButton.disabled = false; toast(`${count} clip terbaik berhasil ditemukan.`);
  }, 850);
});

function clipLength(style) { return style === "educational" ? 28 : style === "story" ? 22 : 18; }
function titles(style) { return style === "educational" ? ["Poin utama yang wajib tahu","Penjelasan paling jelas","Insight terbaik"] : style === "story" ? ["Momen pembuka cerita","Bagian paling emosional","Ending yang kuat"] : ["Hook paling menarik","Momen paling engaging","Potensi viral tertinggi"]; }
function tags(style) { return style === "educational" ? ["insight","jelas","subtitle"] : style === "story" ? ["story","emosi","retention"] : ["hook","high energy","viral"]; }
function formatTime(sec) { const m = Math.floor(sec / 60), s = Math.floor(sec % 60); return `${m}:${String(s).padStart(2,"0")}`; }
function renderClips() {
  emptyState.style.display = "none";
  clipGrid.innerHTML = clips.map(c => `<article class="clip-card"><div class="clip-preview"><video src="${sourceUrl}#t=${c.start},${c.end}" muted preload="metadata"></video><span class="clip-number">CLIP ${c.id}</span><button class="play-button" data-id="${c.id}">▶</button></div><div class="clip-body"><div class="clip-title">${c.title}</div><div class="clip-meta"><span>${formatTime(c.start)} — ${formatTime(c.end)}</span><span class="score">${c.score}% match</span></div><div class="clip-tags">${c.tags.map(t=>`<span class="tag">${t}</span>`).join("")}</div></div></article>`).join("");
  document.querySelectorAll(".play-button").forEach(btn => btn.addEventListener("click", () => preview(Number(btn.dataset.id))));
}
function preview(id) {
  const c = clips.find(x => x.id === id), cardVideo = document.querySelector(`[data-id="${id}"]`).previousElementSibling;
  cardVideo.currentTime = c.start; cardVideo.play(); toast(`Preview clip ${id}`);
  cardVideo.onended = () => cardVideo.pause();
  setTimeout(() => { cardVideo.pause(); }, (c.end - c.start) * 1000);
}
exportButton.addEventListener("click", () => {
  const plan = { app:"ClipForge AI", source:sourceFile?.name, settings:{style:$("#styleSelect").value, subtitles:$("#subtitleToggle").checked}, clips };
  const blob = new Blob([JSON.stringify(plan, null, 2)], {type:"application/json"}), link = document.createElement("a");
  link.href = URL.createObjectURL(blob); link.download = "clipforge-edit-plan.json"; link.click(); URL.revokeObjectURL(link.href); toast("Rencana edit berhasil diunduh.");
});
$("#themeButton").addEventListener("click", () => document.body.classList.toggle("dark"));
function toast(message) { const el = $("#toast"); el.textContent = message; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 2400); }
