import DownloadCount from './base/download-count'

type Props = {
  downloadCount?: number
  tags: string[]
}

const CardMoreInfo = ({
  downloadCount,
  tags,
}: Props) => {
  return (
    <div className="flex  items-center">
      {downloadCount !== undefined && <DownloadCount downloadCount={downloadCount} />}
      {downloadCount !== undefined && tags && tags.length > 0 && <div className="system-xs-regular mx-2 text-text-quaternary">·</div>}
      {tags && tags.length > 0 && (
        <>
          <div className="flex  flex-wrap space-x-2 overflow-hidden">
            {tags.map(tag => (
              <div
                style={{
                  background: 'rgba(107,169,255,0.2)',
                  borderRadius: '4px', padding: '12px 16px',color: '#107BF9',
                }}
                key={tag}
                className="system-xs-regular flex max-w-[120px] space-x-1 overflow-hidden mt-[15px]"
                title={`# ${tag}`}
              >
                <span className="text-text-quaternary" style={{color: '#107BF9'}}>#</span>
                <span className="truncate text-text-tertiary" style={{color: '#107BF9'}}>{tag}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default CardMoreInfo
