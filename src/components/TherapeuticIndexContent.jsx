import { parseTableRows, parseTextBlocks, splitLeadLabel } from "../utils/therapeuticIndex";

const RichLine = ({ text }) => {
  const [label, rest] = splitLeadLabel(text);
  if (!label) return text;
  return (
    <>
      <strong className="ti-lead">{label}</strong>
      {rest && ` ${rest}`}
    </>
  );
};

export const TextBody = ({ body }) =>
  parseTextBlocks(body).map((block, i) => {
    if (block.type !== "list") {
      return (
        <p key={i}>
          <RichLine text={block.text} />
        </p>
      );
    }
    const ListTag = block.ordered ? "ol" : "ul";
    return (
      <ListTag key={i} className={`ti-list ${block.ordered ? "ti-list--ordered" : ""}`}>
        {block.items.map((item, j) => (
          <li key={j}>
            <RichLine text={item} />
          </li>
        ))}
      </ListTag>
    );
  });

export const TableBody = ({ body }) => {
  const { notes, rows } = parseTableRows(body);
  const displayRows = rows.filter((cells) => {
    const c0 = (cells[0] || "").toLowerCase().trim();
    const c1 = (cells[1] || "").toLowerCase().trim();
    return !(
      (c0.includes("botanical extract") || c0.includes("herb")) &&
      (c1.includes("strength") || c1.includes("concentration"))
    );
  });
  return (
    <>
      {notes.map((note, i) => (
        <p key={i} className="ti-table-note">{note}</p>
      ))}
      {displayRows.length > 0 && (
        <div className="ti-table-wrap">
          <table className="ti-table">
            <tbody>
              {displayRows.map((cells, i) => (
                <tr key={i}>
                  {cells.map((cell, j) => (
                    <td key={j}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

/** Renders the body of one tab: text sections as prose, key-info/table sections as cards. */
export const TabItems = ({ items }) =>
  items.map((s, i) =>
    s.type === "text" ? (
      <div key={s.key ?? i} className="ti-prose ti-block">
        <TextBody body={s.body} />
      </div>
    ) : (
      <div key={s.key ?? i} className={`ti-card ti-block ${s.type === "table" ? "ti-card--table" : ""}`}>
        <div className="ti-prose ti-prose--compact">
          {s.type === "table" ? <TableBody body={s.body} /> : <TextBody body={s.body} />}
        </div>
      </div>
    )
  );
