import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ROUTES } from '@/config/constants'
import { readProgress } from './progress'

// Difficulty and target minutes mirror the shared blueprints (300, 510, 750 s). Kept here so the
// setup page never imports the game core or three.js.
const LEVELS = [
  { id: 'easy', difficulty: 1, minutes: 5, ghost: 'on' },
  { id: 'medium', difficulty: 2, minutes: 8.5, ghost: 'optional' },
  { id: 'hard', difficulty: 3, minutes: 12.5, ghost: 'off' },
] as const

const stars = (n: number) => '\u2605'.repeat(n) + '\u2606'.repeat(3 - n)

export default function CopyCraftSetupPage() {
  const { t } = useTranslation()
  const [progress] = useState(() => readProgress())
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-900 via-slate-900 to-slate-950 px-4 py-8">
      <main className="mx-auto max-w-3xl">
        <header className="mb-6 text-center">
          <h1 className="mb-2 text-4xl font-black text-white">{t('copycraft.setup.title')}</h1>
          <p className="text-lg font-bold text-sky-200">{t('copycraft.setup.subtitle')}</p>
          <p className="mx-auto mt-2 max-w-lg text-slate-300">{t('copycraft.setup.description')}</p>
        </header>
        <ul className="grid gap-4 md:grid-cols-3">
          {LEVELS.map((l) => {
            const best = progress[l.id]
            const name = t(`copycraft.levels.${l.id}.name`)
            return (
              <li key={l.id} className="flex flex-col rounded-lg border border-sky-400/40 bg-slate-900/80 p-4 text-slate-100">
                <h2 className="text-xl font-bold">{name}</h2>
                <p className="mt-1 flex-1 text-sm text-slate-300">{t(`copycraft.levels.${l.id}.description`)}</p>
                <p className="mt-2 text-sm">{t('copycraft.setup.targetTime', { minutes: l.minutes })}</p>
                <p className="text-sm">{t(`copycraft.setup.ghost.${l.ghost}`)}</p>
                <p className="mt-2 text-amber-300" aria-label={t('copycraft.setup.bestStars', { count: best })}>
                  <span aria-hidden="true">{stars(best)}</span>
                </p>
                <Link
                  to={`${ROUTES.COPYCRAFT_GAME}?level=${l.difficulty}`}
                  className="mt-3 flex min-h-[44px] items-center justify-center rounded-md bg-green-600 px-4 font-bold text-white hover:bg-green-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                >
                  {t('copycraft.setup.play', { level: name })}
                </Link>
              </li>
            )
          })}
        </ul>
        <p className="mt-6 text-center text-sm text-slate-400">{t('copycraft.setup.howTo')}</p>
      </main>
    </div>
  )
}
