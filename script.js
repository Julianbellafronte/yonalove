const IMAGE_BASE = "./public/fotos";
const AUDIO_BASE = "./public/audios";

// Estas listas fueron tomadas de las carpetas locales al crear esta pagina.
// Si agregas o cambias archivos, solo actualiza estos arrays.
const detectedImages = [
  "90135335-67ae-4169-abb4-7c648a924372.png",
  "D3A9672E-3A6A-4D9D-B2BB-FBAC939EC29C.jpg",
  "DEDF5A93-1B65-418D-8220-77390A3B9951.png",
  "IMG-20200324-WA0018.jpg",
  "IMG-20200324-WA0038.jpg",
  "IMG-20200324-WA0052.jpg",
  "IMG-20200429-WA0118.jpg",
  "IMG_0364.jpg",
  "IMG_20180211_181332730_HDR.jpg",
  "IMG_20200118_180347336.jpg",
  "paja 1.jpg",
  "paja 2.jpg"
];

const detectedAudios = [
  "caca now.ogg",
  "caca.ogg",
  "hdp loco.ogg",
  "leche 2.ogg",
  "leche 3.ogg",
  "todo todo.ogg",
  "WhatsApp Ptt 2026-04-30 at 7.12.40 PM.ogg",
  "WhatsApp Ptt 2026-04-30 at 7.17.42 PM.ogg"
];

// Config principal: cada item representa una card.
// Se asegura de usar TODOS los audios detectados, repitiendo fotos o audios si hace falta.
const totalItems = Math.max(detectedImages.length, detectedAudios.length);
const galleryConfig = Array.from({ length: totalItems }, (_, index) => ({
  title: `Foto ${index + 1}`,
  imageFile: detectedImages[index % detectedImages.length] || "",
  audioFile: detectedAudios[index % detectedAudios.length] || ""
}));

const gallery = document.getElementById("gallery");
const globalStatus = document.getElementById("globalStatus");
const inventory = document.getElementById("inventory");

const sharedAudio = new Audio();
sharedAudio.preload = "auto";

let activeCard = null;
let activeAudioSrc = "";
let hasUserInteraction = false;

function fileToPath(base, fileName) {
  if (!fileName) {
    return "";
  }

  return `${base}/${encodeURIComponent(fileName)}`;
}

function showGlobalStatus(message) {
  globalStatus.textContent = message || "";
}

function setCardStatus(card, message, isError = false) {
  const status = card.querySelector(".card__status");
  if (!status) {
    return;
  }

  status.textContent = message || "";
  status.classList.toggle("is-error", Boolean(isError));
}

function stopActiveAudio() {
  if (activeCard) {
    activeCard.classList.remove("is-playing");
    setCardStatus(activeCard, "");
  }

  sharedAudio.pause();
  sharedAudio.currentTime = 0;
  activeCard = null;
  activeAudioSrc = "";
}

function playAudioForCard(card, item) {
  showGlobalStatus("");

  if (!item.audioSrc) {
    setCardStatus(card, "Este item no tiene audio.", true);
    return;
  }

  if (activeCard && activeCard !== card) {
    stopActiveAudio();
  }

  try {
    if (activeAudioSrc !== item.audioSrc) {
      sharedAudio.src = item.audioSrc;
      activeAudioSrc = item.audioSrc;
    }

    sharedAudio.currentTime = 0;
    activeCard = card;
    card.classList.add("is-playing");
    setCardStatus(card, "Reproduciendo audio...");

    sharedAudio.play().catch((error) => {
      card.classList.remove("is-playing");
      setCardStatus(card, "No se pudo reproducir el audio.", true);
      if (error && error.name === "NotAllowedError" && !hasUserInteraction) {
        showGlobalStatus("Chrome/Edge bloquearon el audio automatico. Haz click una vez y vuelve a pasar el mouse.");
      } else {
        showGlobalStatus(`Error de reproduccion: ${error.message}`);
      }
      activeCard = null;
      activeAudioSrc = "";
    });
  } catch (error) {
    card.classList.remove("is-playing");
    setCardStatus(card, "No se pudo reproducir el audio.", true);
    showGlobalStatus(`Error inesperado: ${error.message}`);
    activeCard = null;
    activeAudioSrc = "";
  }
}

function buildCard(item) {
  const card = document.createElement("article");
  card.className = "card";

  const imageWrap = document.createElement("div");
  imageWrap.className = "card__image-wrap";

  const image = document.createElement("img");
  image.className = "card__image";
  image.src = item.imageSrc;
  image.alt = item.title;
  image.loading = "lazy";

  image.addEventListener("error", () => {
    setCardStatus(card, "No se pudo cargar la imagen.", true);
    showGlobalStatus(`Fallo de imagen: ${item.imageFile}`);
  });

  imageWrap.appendChild(image);
  card.appendChild(imageWrap);

  card.addEventListener("mouseenter", () => {
    playAudioForCard(card, item);
  });

  card.addEventListener("mouseleave", () => {
    if (activeCard === card) {
      stopActiveAudio();
    }
  });

  // Soporte basico en mobile: toque para alternar reproduccion.
  card.addEventListener("click", () => {
    if (activeCard === card) {
      stopActiveAudio();
      return;
    }

    playAudioForCard(card, item);
  });

  return card;
}

function renderInventory() {
  inventory.innerHTML = "";

  const title = document.createElement("h2");
  title.textContent = "Archivos detectados";

  const summary = document.createElement("p");
  summary.textContent = `${detectedImages.length} imagen(es) y ${detectedAudios.length} audio(s).`;

  const note = document.createElement("p");
  note.textContent = "Si cambian los archivos, actualiza detectedImages y detectedAudios en script.js.";

  const imageDetails = document.createElement("details");
  imageDetails.open = false;
  imageDetails.innerHTML = `<summary>Ver imagenes</summary>`;

  const imageList = document.createElement("ul");
  detectedImages.forEach((fileName) => {
    const li = document.createElement("li");
    li.textContent = fileName;
    imageList.appendChild(li);
  });
  imageDetails.appendChild(imageList);

  const audioDetails = document.createElement("details");
  audioDetails.open = false;
  audioDetails.innerHTML = `<summary>Ver audios</summary>`;

  const audioList = document.createElement("ul");
  detectedAudios.forEach((fileName) => {
    const li = document.createElement("li");
    li.textContent = fileName;
    audioList.appendChild(li);
  });
  audioDetails.appendChild(audioList);

  inventory.appendChild(title);
  inventory.appendChild(summary);
  inventory.appendChild(note);
  inventory.appendChild(imageDetails);
  inventory.appendChild(audioDetails);
}

function renderGallery() {
  gallery.innerHTML = "";

  if (!galleryConfig.length) {
    showGlobalStatus("No hay contenido para mostrar. Revisa galleryConfig en script.js.");
    return;
  }

  const items = galleryConfig.map((item) => ({
    ...item,
    imageSrc: fileToPath(IMAGE_BASE, item.imageFile),
    audioSrc: fileToPath(AUDIO_BASE, item.audioFile)
  }));

  items.forEach((item) => {
    gallery.appendChild(buildCard(item));
  });
}

sharedAudio.addEventListener("error", () => {
  if (activeCard) {
    setCardStatus(activeCard, "Error al cargar el audio.", true);
    activeCard.classList.remove("is-playing");
  }

  showGlobalStatus("No se pudo cargar uno de los audios.");
  activeCard = null;
  activeAudioSrc = "";
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopActiveAudio();
  }
});

document.addEventListener(
  "pointerdown",
  () => {
    hasUserInteraction = true;
    if (globalStatus.textContent.includes("bloquearon el audio automatico")) {
      showGlobalStatus("");
    }
  },
  { once: true }
);

window.addEventListener("beforeunload", () => {
  stopActiveAudio();
});

renderGallery();
renderInventory();
