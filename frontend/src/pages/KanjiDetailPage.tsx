import { Link, useLocation, useParams } from 'react-router-dom'
import { useKanjiData } from '../hooks/useKanjiData'
import { StoryCard } from '../components/StoryCard'
import { KanjiSheetExtras } from '../components/KanjiSheetExtras'
import { Icon } from '../components/ui/Icon'

interface DetailLocationState {
  from?: string
}

/** Only allow same-app absolute paths (blocks open redirects). */
function safeReturnPath(value: unknown): string | null {
  if (typeof value !== 'string') return null
  if (!value.startsWith('/') || value.startsWith('//')) return null
  return value
}

export function KanjiDetailPage() {
  const { id: idParam } = useParams()
  const location = useLocation()
  const id = Number(idParam)
  const {
    loading,
    error,
    getKanjiById,
    vocabByKanjiId,
    sentencesByKanjiId,
    photosByKanjiId,
    mediaMap,
  } = useKanjiData()
  const kanji = Number.isFinite(id) ? getKanjiById(id) : undefined
  const vocab = kanji ? (vocabByKanjiId.get(kanji.id) ?? []) : []
  const sentences = kanji ? (sentencesByKanjiId.get(kanji.id) ?? []) : []
  const photos = kanji ? (photosByKanjiId.get(kanji.id) ?? []) : []
  const returnTo = safeReturnPath(
    (location.state as DetailLocationState | null)?.from,
  )

  if (loading) return <p className="text-center text-[var(--muted)]">Cargando…</p>
  if (error) {
    return (
      <p className="rounded-3xl bg-rose-500/15 p-4 text-center text-rose-200">
        {error}
      </p>
    )
  }
  if (!kanji) {
    return (
      <p className="text-center text-[var(--muted)]">
        No encontramos ese kanji.{' '}
        <Link to="/kanjis" className="font-bold text-violet-300">
          Ver la lista
        </Link>
      </p>
    )
  }

  return (
    <div className="space-y-5">
      <Link
        to={returnTo ?? '/kanjis'}
        className="inline-flex items-center gap-1 text-sm font-bold text-[var(--muted)] hover:text-white"
      >
        <Icon name="back" className="h-4 w-4" />
        {returnTo ? 'Volver a la lección' : 'Todos los kanji'}
      </Link>

      <StoryCard
        kanji={kanji}
        mediaMap={mediaMap}
        vocab={vocab}
        sentences={sentences}
      />

      <KanjiSheetExtras kanjiId={kanji.id} vocab={vocab} photos={photos} />
    </div>
  )
}
