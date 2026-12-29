'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Flame, Sparkles, Trophy, X, Zap } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CoinIcon } from '@/components/ui/coin-icon'
import { DIFFICULTY_CONFIG } from '@/lib/constants'
import type { Habit, HabitDifficulty, Stats, Streak } from '@/types/database.types'

interface CelebrationModalProps {
  isOpen: boolean
  onClose: () => void
  habits: Habit[]
  stats: Stats
  streak?: Streak | null
  earnedXP: number
  earnedCoins: number
}

const CELEBRATION_MESSAGES = [
  { title: '🎉 Incrível!', subtitle: 'Você é imparável!' },
  { title: '🏆 Campeão!', subtitle: 'Mais um dia de vitória!' },
  { title: '⭐ Fantástico!', subtitle: 'Sua dedicação é inspiradora!' },
  { title: '🚀 Excepcional!', subtitle: 'Você está voando!' },
  { title: '💪 Mandou bem!', subtitle: 'Continue assim!' },
  { title: '🌟 Brilhante!', subtitle: 'Seu esforço vale ouro!' },
  { title: '🎯 Missão Cumprida!', subtitle: 'Você é um exemplo!' },
  { title: '👑 Lendário!', subtitle: 'Nada pode te parar!' },
]

const CONFETTI_COLORS = [
  '#E52521',
  '#049CD8',
  '#FBD000',
  '#43B047',
  '#FF6B6B',
  '#4ECDC4',
  '#FFD93D',
  '#6BCB77',
]

export function CelebrationModal({
  isOpen,
  onClose,
  habits,
  stats,
  streak,
  earnedXP,
  earnedCoins,
}: CelebrationModalProps) {
  const [message] = useState(
    () => CELEBRATION_MESSAGES[Math.floor(Math.random() * CELEBRATION_MESSAGES.length)]
  )
  const [showStats, setShowStats] = useState(false)
  const [particles, setParticles] = useState<
    Array<{
      id: number
      x: number
      y: number
      color: string
      size: number
      rotation: number
    }>
  >([])

  const generateParticles = useCallback(() => {
    const newParticles = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      size: 4 + Math.random() * 8,
      rotation: Math.random() * 360,
    }))
    setParticles(newParticles)
  }, [])

  useEffect(() => {
    if (isOpen) {
      generateParticles()
      const timer = setTimeout(() => setShowStats(true), 400)
      return () => clearTimeout(timer)
    } else {
      setShowStats(false)
      setParticles([])
    }
  }, [isOpen, generateParticles])

  const totalXPToday = habits.reduce((acc, habit) => {
    const xp = DIFFICULTY_CONFIG[habit.difficulty as HabitDifficulty]?.xp || 10
    return acc + xp
  }, 0)

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          {/* Backdrop with blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Confetti particles */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {particles.map((particle) => (
              <motion.div
                key={particle.id}
                initial={{
                  opacity: 0,
                  x: '50%',
                  y: '-10%',
                  rotate: 0,
                  scale: 0,
                }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  x: `${particle.x}%`,
                  y: ['0%', '100%'],
                  rotate: particle.rotation,
                  scale: [0, 1, 1, 0.5],
                }}
                transition={{
                  duration: 2.5 + Math.random() * 1.5,
                  delay: Math.random() * 0.5,
                  ease: 'easeOut',
                }}
                style={{
                  position: 'absolute',
                  width: particle.size,
                  height: particle.size,
                  backgroundColor: particle.color,
                  borderRadius: Math.random() > 0.5 ? '50%' : '2px',
                }}
              />
            ))}
          </div>

          {/* Modal content */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="relative bg-gradient-to-b from-background to-background-light rounded-3xl shadow-2xl border-2 border-mario-yellow/30 max-w-sm w-full overflow-hidden"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-background-light/50 hover:bg-background-light transition-colors z-10"
            >
              <X size={20} className="text-text-secondary" />
            </button>

            {/* Glow effect */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-mario-yellow/20 rounded-full blur-3xl" />

            {/* Content */}
            <div className="relative p-8 pt-12 text-center">
              {/* Trophy animation */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', delay: 0.2, damping: 10, stiffness: 200 }}
                className="mb-4"
              >
                <div className="relative inline-block">
                  <motion.div
                    animate={{
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, -5, 0],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      repeatType: 'reverse',
                    }}
                  >
                    <Trophy size={80} className="text-mario-yellow drop-shadow-lg" />
                  </motion.div>

                  {/* Sparkles around trophy */}
                  <motion.div
                    animate={{
                      opacity: [0.5, 1, 0.5],
                      scale: [0.8, 1, 0.8],
                    }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="absolute -top-2 -right-2"
                  >
                    <Sparkles size={24} className="text-mario-yellow" />
                  </motion.div>
                  <motion.div
                    animate={{
                      opacity: [0.5, 1, 0.5],
                      scale: [0.8, 1, 0.8],
                    }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
                    className="absolute -bottom-1 -left-2"
                  >
                    <Sparkles size={20} className="text-mario-green" />
                  </motion.div>
                </div>
              </motion.div>

              {/* Title */}
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-3xl font-display font-bold mb-2"
              >
                {message.title}
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-text-secondary text-lg mb-6"
              >
                {message.subtitle}
              </motion.p>

              {/* Stats grid */}
              <AnimatePresence>
                {showStats && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-3 gap-3 mb-6"
                  >
                    {/* XP */}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', delay: 0.2 }}
                      className="bg-mario-blue/10 rounded-2xl p-4 border border-mario-blue/20"
                    >
                      <Zap className="w-6 h-6 text-mario-blue mx-auto mb-1" />
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="text-xl font-bold text-mario-blue"
                      >
                        +{totalXPToday}
                      </motion.p>
                      <p className="text-xs text-text-secondary">XP</p>
                    </motion.div>

                    {/* Coins */}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', delay: 0.3 }}
                      className="bg-mario-yellow/10 rounded-2xl p-4 border border-mario-yellow/20"
                    >
                      <CoinIcon size={24} className="mx-auto mb-1" />
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        className="text-xl font-bold text-mario-yellow"
                      >
                        +{earnedCoins}
                      </motion.p>
                      <p className="text-xs text-text-secondary">Moedas</p>
                    </motion.div>

                    {/* Streak */}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', delay: 0.4 }}
                      className="bg-mario-red/10 rounded-2xl p-4 border border-mario-red/20"
                    >
                      <Flame className="w-6 h-6 text-mario-red mx-auto mb-1" />
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        className="text-xl font-bold text-mario-red"
                      >
                        {streak?.current_streak || 1}
                      </motion.p>
                      <p className="text-xs text-text-secondary">Dias</p>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Habits completed count */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="text-sm text-text-secondary mb-6"
              >
                Você completou{' '}
                <span className="font-bold text-mario-green">{habits.length} hábitos</span> hoje!
              </motion.p>

              {/* Continue button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
              >
                <Button
                  onClick={onClose}
                  className="w-full bg-gradient-to-r from-mario-green to-mario-blue hover:from-mario-green/90 hover:to-mario-blue/90 text-white font-bold py-6 text-lg rounded-xl shadow-lg"
                >
                  Continuar 🎮
                </Button>
              </motion.div>
            </div>

            {/* Bottom decorative wave */}
            <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-mario-red via-mario-yellow to-mario-green" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
