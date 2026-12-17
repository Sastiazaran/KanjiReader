import type { PhotoRecord, VocabRecord } from '../types/data'
import { useProgressRows } from '../hooks/useGameState'
import { MASTERED_LEVEL } from '../lib/progress-service'
import { uniquePhotosByFile } from '../lib/photos'
import { spanishWordMeaning } from '../lib/word-meaning'
import { PhotoCard } from './PhotoCard'
import { ProgressBar } from './ui/ProgressBar'

interface KanjiSheetExtrasProps {
  kanjiId: number
  vocab: VocabRecord[]
  photos: PhotoRecord[]
}

/**
 * Lo que la ficha de un kanji añade a la carta de la lección: fotos, memoria
 * y las palabras que lo usan, con el significado en español.
 */
export function KanjiSheetExtras({ kanjiId, vocab, photos }: KanjiSheetExtrasProps) {
  const progressRows = useProgressRows()
  const progress = progressRows.find((row) => row.kanjiId === kanjiId)
  const srsLevel = progress?.srsLevel ?? 0
  const shownPhotos = uniquePhotosByFile(photos)

  return (
    <div className="space-y-5">
      {shownPhotos.length > 0 && (
        <section className="space-y-3 rounded-3xl border border-white/12 bg-white/5 p-5">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-[var(--muted)]">
            Así se ve en Japón
          </h2>
          {shownPhotos.slice(0, 2).map((photo) => (
            <PhotoCard key={photo.id} photo={photo} />
          ))}
        </section>
      )}

      <section className="rounded-3xl border border-white/12 bg-white/5 p-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-[var(--muted)]">
            Tu memoria de este kanji
          </h2>
          <span className="text-xs font-bold text-white">
            Nivel {srsLevel}/{MASTERED_LEVEL}
          </span>
        </div>
        <ProgressBar
          value={srsLevel / MASTERED_LEVEL}
          barClassName="bg-gradient-to-r from-emerald-400 to-amber-300"
          label="Nivel de memoria"
        />
        <p className="mt-2 text-xs text-[var(--muted)]">
          {progress
            ? `Próximo repaso: ${new Date(progress.nextReview).toLocaleDateString('es')}`
            : 'Todavía no lo has practicado en un juego.'}
        </p>
      </section>

      {vocab.length > 1 && (
        <section className="rounded-3xl border border-white/12 bg-white/5 p-5">
          <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-[var(--muted)]">
            Palabras que lo usan
          </h2>
          <ul className="space-y-2">
            {vocab.slice(0, 12).map((word) => {
              const meaning = spanishWordMeaning(
                word.expression,
                word.reading,
                word.glossary,
              )
              return (
                <li
                  key={word.id}
                  className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/8 pb-2 last:border-0"
                >
                  <span className="text-lg text-white" lang="ja">
                    {word.expression}
                    {word.reading && (
                      <span className="ml-2 text-sm text-[var(--muted)]">
                        {word.reading}
                      </span>
                    )}
                  </span>
                  {meaning && (
                    <span className="text-sm text-[var(--muted)]">{meaning}</span>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
