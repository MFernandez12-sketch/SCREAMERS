// SCREAMERS - Cart Jumpscare


(() => {
    const overlay = document.getElementById("jumpscareOverlay");
    const gif = document.getElementById("jumpscareGif");
    const audio = document.getElementById("jumpscareAudio");
    const closeButton = document.getElementById("closeJumpscare");

    let jumpscareTimer;

    window.playJumpscare = function () {
        clearTimeout(jumpscareTimer);

        overlay.style.display = "flex";

        // Restart the GIF animation
        const gifSource = gif.src;
        gif.src = "";
        gif.src = gifSource;

        // Restart and play the audio
        audio.currentTime = 0;
        audio.play().catch(error => {
            console.log("Audio playback was blocked:", error);
        });

        // Hide after approximately 3.3 seconds
        jumpscareTimer = setTimeout(closeJumpscare, 3300);
    };

    function closeJumpscare() {
        clearTimeout(jumpscareTimer);
        overlay.style.display = "none";
        audio.pause();
        audio.currentTime = 0;
    }

    closeButton.addEventListener("click", closeJumpscare);
})();
