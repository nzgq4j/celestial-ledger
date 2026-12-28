// What a modality means, opened from the Modality card on the birth chart and the day chart.
import { SIGNS, type BodyPlacement, type Modality } from '../engine/atlas';
import { fill, useContent, useStrings } from '../i18n';
import { BottomSheet, SheetSection } from './BottomSheet';
import css from './ModalitySheet.module.css';

export function ModalitySheet({ open, modality: m, placements, onClose }: { open: boolean; modality: Modality; placements: readonly BodyPlacement[]; onClose: () => void }) {
  const strings = useStrings(), s = strings.stars;
  const c = useContent();
  const t = c.modalityText[m];
  const signs = SIGNS.map((x, i) => ({ glyph: x.glyph, modality: x.modality, name: c.signs[i].name })).filter(x => x.modality === m);
  const here = placements.filter(b => b.sign.modality === m);
  return (
    <BottomSheet open={open} onClose={onClose} kicker={s.modality} title={c.modalities[m]}>
      <SheetSection accent="amber" label={s.modalityMeaning} title={t.tagline}><p>{t.about}</p></SheetSection>
      <SheetSection accent="violet" label={s.modalityHere}>
        {here.length > 0 ? (
          <ul className={css.list}>
            {here.map(b => (
              <li key={b.key} data-evidence={b.evidenceId}>
                <span className={css.glyph} aria-hidden="true">{SIGNS[b.signIdx].glyph}</span>
                <span>{fill(s.placementIn, { body: b.key === 'rising' ? s.ascendant : b.name, sign: c.signs[b.signIdx].name })}</span>
              </li>
            ))}
          </ul>
        ) : <p>{s.modalityNone}</p>}
      </SheetSection>
      <SheetSection accent="teal" label={s.modalitySigns}>
        <ul className={css.list}>
          {signs.map((x, i) => (
            <li key={x.name}>
              <span className={css.glyph} aria-hidden="true">{x.glyph}</span>
              <span><strong>{x.name}</strong><br />{t.signs[i]}</span>
            </li>
          ))}
        </ul>
      </SheetSection>
      <SheetSection label={s.modalitySeason}><p>{t.season}</p></SheetSection>
      <SheetSection accent="amber" label={s.modalityStrengths}><p>{t.strengths}</p></SheetSection>
      <SheetSection accent="violet" label={s.modalityChallenge}><p>{t.challenge}</p></SheetSection>
      <SheetSection accent="teal" label={strings.numbers.love}><p>{t.love}</p></SheetSection>
      <SheetSection accent="teal" label={strings.numbers.work}><p>{t.work}</p></SheetSection>
      <SheetSection label={s.modalityLots}><p>{t.lots}</p></SheetSection>
      <SheetSection label={s.modalityLittle}><p>{t.little}</p></SheetSection>
    </BottomSheet>
  );
}
