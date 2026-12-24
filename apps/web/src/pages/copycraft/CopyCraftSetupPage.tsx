import { Link } from 'react-router-dom'
import { ROUTES } from '@/config/constants'

/** Stub setup page (no three.js). Replaced by the real setup page in U4b. */
export default function CopyCraftSetupPage() {
  const levels = [
    { n: 1, label: 'Easy' },
    { n: 2, label: 'Medium' },
    { n: 3, label: 'Hard' },
  ]
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-bold">CopyCraft</h1>
      <ul className="space-y-2">
        {levels.map((l) => (
          <li key={l.n}>
            <Link className="block rounded bg-green-600 px-4 py-3 text-white" to={`${ROUTES.COPYCRAFT_GAME}?level=${l.n}`}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
