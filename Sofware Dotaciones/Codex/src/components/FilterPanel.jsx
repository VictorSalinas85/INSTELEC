export default function FilterPanel({ children, onClear }) {
  return (
    <div className="panel p-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{children}</div>
      {onClear && (
        <div className="mt-4 flex justify-end">
          <button className="btn-secondary" type="button" onClick={onClear}>
            Limpiar filtros
          </button>
        </div>
      )}
    </div>
  );
}
