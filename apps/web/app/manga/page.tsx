import { apiFetch } from '@/lib/api';

export default async function MangaPage() {
  const titles = await apiFetch<Array<{ id: number; name: string; chapters: Array<{ id: number; chapterNo: number; name: string }> }>>('/manga');

  return (
    <div className="space-y-4">
      {titles.map((title) => (
        <div key={title.id} className="rounded-xl border border-border bg-panel p-4">
          <h2 className="text-lg font-semibold">{title.name}</h2>
          <div className="mt-2 space-y-1 text-sm">
            {title.chapters.map((chapter) => (
              <a className="block" href={`/chapter/${chapter.id}`} key={chapter.id}>
                Chapter {chapter.chapterNo}: {chapter.name}
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
