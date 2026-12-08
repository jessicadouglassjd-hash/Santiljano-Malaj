export function SectionHead({ title, text }: { title: string; text?: string }) {
  return (
    <div className="shead">
      <h2>{title}</h2>
      {text ? <p>{text}</p> : null}
    </div>
  );
}
