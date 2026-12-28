// What an element or a modality means, opened from the balance cards on the birth chart and the day chart.
import { SIGNS, type BodyPlacement, type Element, type Modality } from '../engine/atlas';
import { fill, useContent, useStrings } from '../i18n';
import { BottomSheet, SheetSection } from './BottomSheet';
import css from './BalanceSheet.module.css';

export type BalanceTopic = { kind: 'element'; value: Element } | { kind: 'modality'; value: Modality };

export function BalanceSheet({ open, topic, placements, onClose }: { open: boolean; topic: BalanceTopic; placements: readonly BodyPlacement[]; onClose: () => void }) {
  const strings = useStrings(), s = strings.stars;
  const c = useContent();
  const view = topic.kind === 'element'
    ? {
      name: c.elements[topic.value], text: c.elementText[topic.value],
      kicker: s.element, meaning: s.elementMeaning, signs: s.elementSigns, lots: s.elementLots, little: s.elementLittle,
      image: { label: s.elementNature, text: c.elementText[topic.value].nature }, mix: c.elementText[topic.value].mix,
    }
    : {
      name: c.modalities[topic.value], text: c.modalityText[topic.value],
      kicker: s.modality, meaning: s.modalityMeaning, signs: s.modalitySigns, lots: s.modalityLots, little: s.modalityLittle,
      image: { label: s.modalitySeason, text: c.modalityText[topic.value].season }, mix: null,
    };
  const t = view.text;
  const signs = SIGNS.map((x, i) => ({ glyph: x.glyph, group: x[topic.kind], name: c.signs[i].name })).filter(x => x.group === topic.value);
  const here = placements.filter(b => b.sign[topic.kind] === topic.value);
  return (
    <BottomSheet open={open} onClose={onClose} kicker={view.kicker} title={view.name}>
      <SheetSection accent="amber" label={view.meaning} title={t.tagline}><p>{t.about}</p></SheetSection>
      <SheetSection accent="violet" label={s.balanceHere}>
        {here.length > 0 ? (
          <ul className={css.list}>
            {here.map(b => (
              <li key={b.key} data-evidence={b.evidenceId}>
                <span className={css.glyph} aria-hidden="true">{SIGNS[b.signIdx].glyph}</span>
                <span>{fill(s.placementIn, { body: b.key === 'rising' ? s.ascendant : b.name, sign: c.signs[b.signIdx].name })}</span>
              </li>
            ))}
          </ul>
        ) : <p>{s.balanceNone}</p>}
      </SheetSection>
      <SheetSection accent="teal" label={view.signs}>
        <ul className={css.list}>
          {signs.map((x, i) => (
            <li key={x.name}>
              <span className={css.glyph} aria-hidden="true">{x.glyph}</span>
              <span><strong>{x.name}</strong><br />{t.signs[i]}</span>
            </li>
          ))}
        </ul>
      </SheetSection>
      <SheetSection label={view.image.label}><p>{view.image.text}</p></SheetSection>
      <SheetSection accent="amber" label={s.balanceStrengths}><p>{t.strengths}</p></SheetSection>
      <SheetSection accent="violet" label={s.balanceChallenge}><p>{t.challenge}</p></SheetSection>
      <SheetSection accent="teal" label={strings.numbers.love}><p>{t.love}</p></SheetSection>
      <SheetSection accent="teal" label={strings.numbers.work}><p>{t.work}</p></SheetSection>
      {view.mix && <SheetSection accent="amber" label={s.elementMix}><p>{view.mix}</p></SheetSection>}
      <SheetSection label={view.lots}><p>{t.lots}</p></SheetSection>
      <SheetSection label={view.little}><p>{t.little}</p></SheetSection>
    </BottomSheet>
  );
}
