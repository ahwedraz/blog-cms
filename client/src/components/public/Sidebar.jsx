export default function Sidebar({
  categories, tags,
  selectedCategory, selectedTag,
  onCategoryChange, onTagChange,
  onClear
}) {
  const hasFilter = selectedCategory || selectedTag

  return (
    <aside className="w-56 shrink-0">
      {/* Filter header */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-xs font-sans uppercase tracking-widest text-mist">Filter</p>
        {hasFilter && (
          <button
            onClick={onClear}
            className="text-xs font-sans text-rust hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div className="mb-8">
          <p className="text-xs font-sans uppercase tracking-widest text-ink mb-3">Categories</p>
          <div className="space-y-1">
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => onCategoryChange(
                  selectedCategory === cat._id ? '' : cat._id
                )}
                className={`block w-full text-left text-sm font-sans py-1.5 border-l-2 pl-3 transition-colors ${
                  selectedCategory === cat._id
                    ? 'border-rust text-rust'
                    : 'border-transparent text-mist hover:text-ink hover:border-line'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tags */}
      {tags.length > 0 && (
        <div>
          <p className="text-xs font-sans uppercase tracking-widest text-ink mb-3">Tags</p>
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <button
                key={tag._id}
                onClick={() => onTagChange(
                  selectedTag === tag._id ? '' : tag._id
                )}
                className={`text-xs font-sans px-2.5 py-1 border transition-colors ${
                  selectedTag === tag._id
                    ? 'bg-ink text-white border-ink'
                    : 'border-line text-mist hover:border-ink hover:text-ink'
                }`}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  )
}