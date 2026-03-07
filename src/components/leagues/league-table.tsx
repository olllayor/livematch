import { FavoriteClubButton } from "@/components/favorites/favorite-club-button";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { SurfaceCard } from "@/components/ui/surface-card";
import type { LeagueTablePayload } from "@/lib/football/types";

export function LeagueTable({ table }: { table: LeagueTablePayload }) {
  return (
    <SurfaceCard className="overflow-hidden p-0">
      <div className="border-b border-[var(--border)] px-5 py-4">
        <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
          Standings
        </p>
        <h2 className="mt-2 text-3xl font-semibold text-[var(--paper)]">{table.league.name}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead className="bg-[var(--surface-muted)] text-[11px] uppercase tracking-[0.08em] text-[var(--muted)]">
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
                className="border-t border-[var(--border)] text-[var(--paper)]"
              >
                <td className="px-4 py-3 font-semibold">{row.position}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <FavoriteClubButton
                      team={{
                        name: row.teamName,
                        shortName: row.teamShortName,
                        teamCode: row.teamCode,
                        badgeUrl: row.crestUrl,
                        sportsrcTeamId: row.sportsrcTeamId,
                        canonicalClubKey: row.canonicalClubKey,
                      }}
                      competitionCode={table.league.code}
                      className="h-9 w-9"
                    />
                    <EntityAvatar
                      name={row.teamName}
                      imageUrl={row.crestUrl}
                      size="sm"
                      alt={`${row.teamName} crest`}
                    />
                    <div className="flex flex-col">
                      <span className="font-medium">{row.teamName}</span>
                      <span className="text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
                        {row.teamCode}
                      </span>
                    </div>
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
    </SurfaceCard>
  );
}
