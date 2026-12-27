import { useTranslations } from "next-intl";
import { Portrait } from "@/components/ui/Portrait";
import type { MemberField } from "@/lib/api/types";

/** The member's pass: who they are and what they have done. Holds the page's h1. */
export function MemberPass({ member, attended, place }: {
  member: { memberNo: number; fullName: string; field: MemberField; major: string | null; avatarUrl: string | null; totalPoints: number };
  attended: number;
  place: number | null;
}) {
  const t = useTranslations();
  const stats: [number, string][] = [
    [member.totalPoints, t("profile.statPoints")],
    [attended, t("profile.statAttended")],
    ...(place ? ([[place, t("profile.statPlace")]] as [number, string][]) : []),
  ];
  return (
    <div className="pass">
      <div className="pass__card surface-hour">
        <Portrait name={member.fullName} src={member.avatarUrl} sizes="(min-width: 48rem) 20rem, 60vw" className="pass__photo" />
        <div className="pass__body">
          <p className="pass__no">{t("profile.memberNo", { no: member.memberNo })}</p>
          <h1 className="pass__name wide">{member.fullName}</h1>
          <p className="pass__field">
            {t(`leaderboard.fields.${member.field}`)}
            {member.major && <span>{member.major}</span>}
          </p>
          <dl className="pass__stats">
            {stats.map(([value, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className="narrow">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
