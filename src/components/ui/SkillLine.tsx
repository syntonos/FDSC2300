import { Fragment } from 'react';

export function SkillLine({ skills, technique, keepPhrases = false }: {
  skills: string[];
  technique?: string;
  keepPhrases?: boolean;
}) {
  const labels = skills.length ? skills : technique?.split(/\s*&\s*/) ?? [];
  if (!labels.length) return null;
  const text = keepPhrases ? labels.map((label, index) =>
    <Fragment key={index}>
      {index > 0 && ' '}
      <span>{index > 0 && '· '}{label}</span>
    </Fragment>
  ) : labels.join(' · ');

  return <p className="dish-skills">{text}</p>;
}
