'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { CelebrationModal } from '@/components/map/celebration-modal'
import { ConfettiCelebration } from '@/components/map/confetti-celebration'
import { DailyProgressBanner } from '@/components/map/daily-progress-banner'
import { HabitList } from '@/components/map/habit-list'
import { useCompleteHabit } from '@/components/map/hooks/use-complete-habit'
import { useRealtimeStats } from '@/components/map/hooks/use-realtime-stats'
import { MapHeader } from '@/components/map/map-header'
import { AnimatedCoinsDisplay } from '@/components/ui/animated-coins-display'
import { createClient } from '@/lib/supabase/client'
import type { Checkin, Habit, Profile, Stats, Streak } from '@/types/database.types'

interface RecentCheckin {
  habit_id: string
  date: string
}

interface MapViewProps {
  stats: Stats
  profile: Profile
  habits: Habit[]
  checkins: Checkin[]
  streak?: Streak | null
  recentCheckins?: RecentCheckin[]
}

export function MapView({
  stats,
  profile,
  habits,
  checkins,
  streak,
  recentCheckins = [],
}: MapViewProps) {
  const router = useRouter()
  const [showConfetti, setShowConfetti] = useState(false)
  const [showCelebrationModal, setShowCelebrationModal] = useState(false)
  const [justCompletedAll, setJustCompletedAll] = useState(false)
  const [earnedCoinsToday, setEarnedCoinsToday] = useState(0)

  const handleAllCompleted = useCallback(() => {
    if (!justCompletedAll) {
      setShowConfetti(true)
      setShowCelebrationModal(true)
      setJustCompletedAll(true)
    }
  }, [justCompletedAll])

  const { localStats, completingHabit, completedHabitIds, completeHabit, setLocalStats } =
    useCompleteHabit({
      initialCheckins: checkins,
      initialStats: stats,
      onAllCompleted: handleAllCompleted,
      totalHabits: habits.length,
    })

  // Subscribe to realtime stats updates
  useRealtimeStats({
    userId: stats.user_id,
    onStatsUpdate: setLocalStats,
    currentStats: localStats,
  })

  // Check if all habits are completed on mount/update
  const progress = habits.length > 0 ? (completedHabitIds.size / habits.length) * 100 : 0

  // Calculate earned coins today based on XP difference
  const earnedXPToday = useMemo(() => {
    return localStats.xp - stats.xp
  }, [localStats.xp, stats.xp])

  useEffect(() => {
    const coinsDiff = localStats.coins - stats.coins
    if (coinsDiff > 0) {
      setEarnedCoinsToday(coinsDiff)
    }
  }, [localStats.coins, stats.coins])

  useEffect(() => {
    if (progress === 100 && habits.length > 0 && !justCompletedAll) {
      setShowConfetti(true)
      setShowCelebrationModal(true)
      setJustCompletedAll(true)
    }
  }, [progress, habits.length, justCompletedAll])

  const handleArchiveHabit = useCallback(
    async (habitId: string) => {
      const supabase = createClient()
      const { error } = await supabase
        .from('habits')
        .update({ is_archived: true })
        .eq('id', habitId)

      if (error) {
        toast.error('Erro ao arquivar hábito', { position: 'top-right' })
      } else {
        toast.success('Hábito arquivado', { position: 'top-right' })
        router.refresh()
      }
    },
    [router]
  )

  return (
    <div className="min-h-screen md:ml-64">
      <ConfettiCelebration trigger={showConfetti} onComplete={() => setShowConfetti(false)} />

      <CelebrationModal
        isOpen={showCelebrationModal}
        onClose={() => setShowCelebrationModal(false)}
        habits={habits}
        stats={localStats}
        streak={streak}
        earnedXP={earnedXPToday}
        earnedCoins={earnedCoinsToday}
      />

      <div className="max-w-2xl mx-auto p-4 md:p-6 md:py-8 space-y-6">
        <MapHeader profile={profile} stats={localStats} streak={streak} />

        <DailyProgressBanner habits={habits} completedHabitIds={completedHabitIds} />

        <HabitList
          habits={habits}
          completedHabitIds={completedHabitIds}
          completingHabit={completingHabit}
          recentCheckins={recentCheckins}
          userName={profile.name}
          onCompleteHabit={completeHabit}
          onArchiveHabit={handleArchiveHabit}
          onHabitCreated={() => router.refresh()}
        />
      </div>

      <AnimatedCoinsDisplay coins={localStats.coins} />
    </div>
  )
}
