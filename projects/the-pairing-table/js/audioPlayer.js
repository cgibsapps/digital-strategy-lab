/**
 * Inline 30-Second Listening Room Audio Preview Controller
 * Ensures only one preview plays at a time and emits progress updates to UI listeners.
 */

class PreviewAudioController {
    constructor() {
        this.audio = new Audio();
        this.audio.preload = 'none';
        this.activeId = null;
        this.activeUrl = null;
        this.listeners = new Set();

        this.audio.addEventListener('timeupdate', () => this.emit());
        this.audio.addEventListener('ended', () => {
            this.activeId = null;
            this.emit();
        });
        this.audio.addEventListener('pause', () => this.emit());
        this.audio.addEventListener('play', () => this.emit());
        this.audio.addEventListener('error', () => {
            this.activeId = null;
            this.emit('Audio preview could not be loaded.');
        });
    }

    subscribe(fn) {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
    }

    getState() {
        const dur = Number.isFinite(this.audio.duration) && this.audio.duration > 0 ? this.audio.duration : 30;
        const cur = this.audio.currentTime || 0;
        return {
            activeId: this.activeId,
            playing: !this.audio.paused && Boolean(this.activeId),
            currentTime: cur,
            duration: dur,
            progress: Math.min(1, cur / dur)
        };
    }

    emit(errorMsg = '') {
        const snap = { ...this.getState(), errorMsg };
        for (const fn of this.listeners) {
            try { fn(snap); } catch { /* ignore */ }
        }
    }

    async toggle(trackId, previewUrl) {
        if (!previewUrl) return;
        if (this.activeId === trackId && !this.audio.paused) {
            this.audio.pause();
            return;
        }
        if (this.activeId !== trackId || this.activeUrl !== previewUrl) {
            this.audio.pause();
            this.audio.src = previewUrl;
            this.activeId = trackId;
            this.activeUrl = previewUrl;
        }
        try {
            await this.audio.play();
        } catch {
            this.activeId = null;
            this.emit('Playback blocked by browser autoplay policy, tap again.');
        }
    }

    stop() {
        if (!this.audio.paused) this.audio.pause();
        this.audio.currentTime = 0;
        this.activeId = null;
        this.emit();
    }
}

export const audioPlayer = new PreviewAudioController();
