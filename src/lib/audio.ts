class AmbientAudio {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private nodes: OscillatorNode[] = []
  private lfo: OscillatorNode | null = null
  private running = false

  async start() {
    if (this.running) return
    const AudioCtor =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtor) return
    this.ctx = this.ctx ?? new AudioCtor()
    await this.ctx.resume()
    const master = this.ctx.createGain()
    master.gain.setValueAtTime(0.0001, this.ctx.currentTime)
    master.gain.exponentialRampToValueAtTime(0.055, this.ctx.currentTime + 3)
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 260
    filter.Q.value = 0.7
    master.connect(filter).connect(this.ctx.destination)
    const frequencies = [55, 82.5, 110, 164.8]
    this.nodes = frequencies.map((frequency, index) => {
      const osc = this.ctx!.createOscillator()
      const gain = this.ctx!.createGain()
      osc.type = index % 2 === 0 ? 'sine' : 'triangle'
      osc.frequency.value = frequency
      gain.gain.value = 0.2 / (index + 1)
      osc.connect(gain).connect(master)
      osc.start()
      return osc
    })
    const lfo = this.ctx.createOscillator()
    const lfoGain = this.ctx.createGain()
    lfo.frequency.value = 0.045
    lfoGain.gain.value = 0.012
    lfo.connect(lfoGain).connect(master.gain)
    lfo.start()
    this.lfo = lfo
    this.master = master
    this.running = true
  }

  stop() {
    if (!this.running || !this.ctx || !this.master) return
    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setValueAtTime(Math.max(this.master.gain.value, 0.0001), now)
    this.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.8)
    window.setTimeout(() => {
      this.nodes.forEach((node) => {
        try {
          node.stop()
        } catch {
          /* already stopped */
        }
      })
      try {
        this.lfo?.stop()
      } catch {
        /* already stopped */
      }
      this.nodes = []
      this.lfo = null
      this.master = null
      this.running = false
    }, 900)
  }

  toggle(on: boolean) {
    if (on) void this.start()
    else this.stop()
  }

  dispose() {
    this.nodes.forEach((node) => {
      try {
        node.stop()
      } catch {
        /* already stopped */
      }
    })
    try {
      this.lfo?.stop()
    } catch {
      /* already stopped */
    }
    void this.ctx?.close()
    this.ctx = null
    this.running = false
  }
}

export const ambientAudio = new AmbientAudio()
