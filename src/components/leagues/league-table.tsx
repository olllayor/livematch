import type { LeagueTablePayload } from "@/lib/football/types";

export function LeagueTable({ table }: { table: LeagueTablePayload }) {
  return (
    <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-[rgba(14,22,20,0.82)]">
      <div className="border-b border-white/10 px-5 py-4">
        <p className="text-[11px] uppercase tracking-[0.34em] text-[var(--muted)]">
          Standings
        </p>
        <h2 className="mt-2 font-display text-4xl text-[var(--paper)]">
          {table.league.name}
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead className="bg-black/10 text-[10px] uppercase tracking-[0.28em] text-[var(--muted)]">
            <tr>
              <th className="px-4 py-3">Pos</th>
              <th className="px-4 py-3">Club</th>
              <th className="px-4 py-3">P</th>
              <th className="px-4 py-3">W</th>
              <th className="px-4 py-3">D</th>
              <th className="px-4 py-3">L</th>
              <th className="px-4 py-3">GD</th>
              <th className="px-4 py-3">Pts</th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr
                key={`${row.position}-${row.teamCode}`}
                className="border-t border-white/6 text-[var(--paper)]"
              >
                <td className="px-4 py-3 font-semibold">{row.position}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-col">
                    <span className="font-medium">{row.teamName}</span>
                    <span className="text-xs uppercase tracking-[0.24em] text-[var(--muted)]">
                      {row.teamCode}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">{row.played}</td>
                <td className="px-4 py-3">{row.won}</td>
                <td className="px-4 py-3">{row.draw}</td>
                <td className="px-4 py-3">{row.lost}</td>
                <td className="px-4 py-3">{row.goalDifference}</td>
                <td className="px-4 py-3 font-semibold text-[var(--signal)]">
                  {row.points}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
