import { cardClass, cardTitle, formatNumber } from './format';

// A two or three column breakdown; `rows` are { name, value } and share adds a percentage column.
const CountTable = ({ title, nameHeading, valueHeading, rows, share = false, empty = 'Nothing recorded in this range.' }) => {
    const total = rows.reduce((sum, row) => sum + row.value, 0);
    return (
        <section className={cardClass}>
            <h2 className={cardTitle}>{title}</h2>
            {rows.length === 0 || (share && total === 0) ? (
                <p className="mt-3 text-sm text-gray-600">{empty}</p>
            ) : (
                <table className="mt-3 w-full text-sm">
                    <thead>
                        <tr className="border-b border-gray-200 text-gray-600">
                            <th scope="col" className="py-2 pr-3 text-left font-bold">{nameHeading}</th>
                            <th scope="col" className="py-2 text-right font-bold">{valueHeading}</th>
                            {share && <th scope="col" className="py-2 pl-3 text-right font-bold">Share</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.name} className="border-b border-gray-100 last:border-0">
                                <th scope="row" className="py-2 pr-3 text-left font-medium text-gray-900 [overflow-wrap:anywhere]">{row.name}</th>
                                <td className="py-2 text-right tabular-nums">{formatNumber(row.value)}</td>
                                {share && <td className="py-2 pl-3 text-right tabular-nums">{Math.round((row.value / total) * 100)}%</td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
};

export default CountTable;
