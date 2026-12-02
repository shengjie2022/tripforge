import type { PhotoItem } from '../data/types'

/** 实景图网格 */
export function PhotoGallery({
  photos,
  loading,
}: {
  photos: PhotoItem[]
  loading: boolean
}) {
  if (loading) {
    return (
      <div className="photo-skeleton">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
      </div>
    )
  }

  // 一张都没搜到就整块隐藏，不给用户看"失败"
  if (!photos.length) return null

  return (
    <>
      <div className="photo-grid">
        {photos.map((p) => (
          <a
            className="photo-cell"
            key={p.url}
            href={p.pageUrl}
            target="_blank"
            rel="noreferrer noopener"
            title={`${p.title} · ${p.author} · ${p.license}`}
          >
            <img src={p.url} alt={p.title} loading="lazy" />
            <div className="photo-cap">
              <div className="pt">{p.title}</div>
              <div className="pa">
                {p.author} · {p.license}
              </div>
            </div>
          </a>
        ))}
      </div>
      <div className="photo-credit">
        实景图来自 Wikimedia Commons，版权归原作者所有；点击图片可查看原始文件与授权全文。
        图片按景点名检索得到，不代表就是该景点本身。
      </div>
    </>
  )
}
