// On-screen toggle for the follow-the-ball chase camera. Labels come from the page (locale keys land in U7).
interface Props {
  follow: boolean
  onToggle(next: boolean): void
  label: string
}

export function CameraToggle({ follow, onToggle, label }: Props) {
  return (
    <button
      type="button"
      aria-pressed={follow}
      onClick={() => onToggle(!follow)}
      className="absolute top-3 right-3 rounded-lg px-3 py-1 text-sm font-bold border border-green-600/40 bg-green-900/80 text-green-100 aria-pressed:bg-green-600"
    >
      {label}
    </button>
  )
}
