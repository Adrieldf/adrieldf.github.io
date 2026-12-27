/** Notes for Adriel. Only rendered by `npm run dev`, never exported. */
export function Todos({ items }: { items: readonly string[] }) {
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <ul className="todos">
      {items.map((item) => (
        <li key={item}>TODO: {item}</li>
      ))}
    </ul>
  );
}
