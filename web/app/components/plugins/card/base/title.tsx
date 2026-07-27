const Title = ({
  title,
}: {
  title: string
}) => {
  return (
    <div className='system-md-semibold truncate text-text-secondary' style={{fontSize: '20px' }}>
      {title}
    </div>
  )
}

export default Title
