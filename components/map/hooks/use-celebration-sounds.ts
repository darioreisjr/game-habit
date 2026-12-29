'use client'

import { useCallback, useRef } from 'react'

type SoundType = 'complete' | 'allComplete' | 'periodComplete' | 'coin'

interface UseCelebrationSoundsReturn {
  playSound: (type: SoundType) => void
  isSoundEnabled: boolean
  toggleSound: () => void
}

const SOUND_ENABLED_KEY = 'game-habit-sounds-enabled'

export function useCelebrationSounds(): UseCelebrationSoundsReturn {
  const audioContextRef = useRef<AudioContext | null>(null)

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      )()
    }
    return audioContextRef.current
  }, [])

  const isSoundEnabled =
    typeof window !== 'undefined' ? localStorage.getItem(SOUND_ENABLED_KEY) !== 'false' : true

  const toggleSound = useCallback(() => {
    const newValue = !isSoundEnabled
    localStorage.setItem(SOUND_ENABLED_KEY, String(newValue))
  }, [isSoundEnabled])

  const playTone = useCallback(
    (
      frequency: number,
      duration: number,
      type: OscillatorType = 'sine',
      volume: number = 0.3,
      delay: number = 0
    ) => {
      const ctx = getAudioContext()
      const oscillator = ctx.createOscillator()
      const gainNode = ctx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(ctx.destination)

      oscillator.type = type
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + delay)

      // Envelope for smooth sound
      gainNode.gain.setValueAtTime(0, ctx.currentTime + delay)
      gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + delay + 0.02)
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + duration)

      oscillator.start(ctx.currentTime + delay)
      oscillator.stop(ctx.currentTime + delay + duration)
    },
    [getAudioContext]
  )

  const playSound = useCallback(
    (type: SoundType) => {
      if (!isSoundEnabled) return

      try {
        switch (type) {
          case 'complete':
            // Simple "ding" sound - single pleasant note
            playTone(880, 0.15, 'sine', 0.2) // A5
            playTone(1108.73, 0.2, 'sine', 0.15, 0.08) // C#6
            break

          case 'allComplete':
            // Victory fanfare - ascending chord progression
            playTone(523.25, 0.15, 'sine', 0.25) // C5
            playTone(659.25, 0.15, 'sine', 0.25, 0.1) // E5
            playTone(783.99, 0.15, 'sine', 0.25, 0.2) // G5
            playTone(1046.5, 0.3, 'sine', 0.3, 0.3) // C6
            // Add harmonics for richer sound
            playTone(1318.51, 0.4, 'sine', 0.15, 0.35) // E6
            break

          case 'periodComplete':
            // Mini celebration - two note chime
            playTone(698.46, 0.12, 'sine', 0.2) // F5
            playTone(880, 0.18, 'sine', 0.2, 0.1) // A5
            break

          case 'coin':
            // Coin collect sound - classic game-like
            playTone(988, 0.08, 'square', 0.15) // B5
            playTone(1319, 0.12, 'square', 0.12, 0.08) // E6
            break
        }
      } catch {
        // Audio not supported or blocked
        console.warn('Audio playback failed')
      }
    },
    [isSoundEnabled, playTone]
  )

  return {
    playSound,
    isSoundEnabled,
    toggleSound,
  }
}
