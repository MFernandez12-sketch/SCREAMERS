// SCREAMERS - Random Horror Sound System

const sounds = [
    "sounds/dragon-studio-scary-scream-401725.mp3",
    "sounds/dragon-studio-scary-ghost-whisper-410565.mp3",
    "sounds/hgoliya08-scary-sound-effect-298866.mp3",
    "sounds/dragon-studio-scary-chimes-359876.mp3",
    "sounds/freesound_community-scary-scream-3-81274.mp3",
    "sounds/oliper18-scary-laugh-377526.mp3"
];

const audio = new Audio();
audio.volume = 0.5;

let soundEnabled = false;
let lastSound = -1;

function playRandomSound() {

    if (!soundEnabled) return;

    let randomIndex;

    do {
        randomIndex = Math.floor(Math.random() * sounds.length);
    } while (randomIndex === lastSound);

    lastSound = randomIndex;

    audio.src = sounds[randomIndex];

    audio.play().catch(console.error);
}

audio.addEventListener("ended", function() {

    if (soundEnabled) {
        setTimeout(playRandomSound,
            Math.random() * 30000 + 15000);
    }

});

// Activate audio after the visitor's first click
document.addEventListener("click", function() {

    if (!soundEnabled) {

        soundEnabled = true;

        playRandomSound();

    }

}, { once: true });
