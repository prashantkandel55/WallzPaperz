import type { WallpaperRecord } from '../../../../shared/wallpaper'
import { LayoutGroup } from 'framer-motion'
import { useWallzStore } from '../../store/useWallzStore'
import { WallpaperCard } from './WallpaperCard'

function cardLayout(index: number): 'default' | 'featured' | 'tall' {
  if (index === 0) return 'featured'
  if (index > 0 && (index + 1) % 5 === 0) return 'tall'
  return 'default'
}

export function WallpaperGrid(props: {
  items: WallpaperRecord[]
  onOpen: (w: WallpaperRecord) => void
  onApply: (id: string) => void
  onPreview: (id: string) => void
  onRemove: (id: string) => void
  onContextMenu?: (clientX: number, clientY: number, item: WallpaperRecord) => void
}): JSX.Element {
  const gridLayout = useWallzStore((s) => s.gridLayout)

  if (gridLayout === 'list') {
    return (
      <LayoutGroup>
        <div className="flex flex-col gap-3">
          {props.items.map((item, index) => (
            <WallpaperCard
              key={item.id}
              item={item}
              index={index}
              layout="default"
              onOpen={props.onOpen}
              onApply={props.onApply}
              onPreview={props.onPreview}
              onRemove={props.onRemove}
              onContextMenu={
                props.onContextMenu ? (x, y) => props.onContextMenu!(x, y, item) : undefined
              }
            />
          ))}
        </div>
      </LayoutGroup>
    )
  }

  return (
    <LayoutGroup>
      <div className="wallpaper-grid">
        {props.items.map((item, index) => (
          <WallpaperCard
            key={item.id}
            item={item}
            index={index}
            layout={cardLayout(index)}
            onOpen={props.onOpen}
            onApply={props.onApply}
            onPreview={props.onPreview}
            onRemove={props.onRemove}
            onContextMenu={props.onContextMenu ? (x, y) => props.onContextMenu!(x, y, item) : undefined}
          />
        ))}
      </div>
    </LayoutGroup>
  )
}
