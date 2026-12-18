import { IonAccordion, IonAccordionGroup, IonButton, IonItem, IonLabel, IonList, IonSpinner, IonText } from '@ionic/react';
import { codeSlashOutline, documentTextOutline, locationOutline, logoAndroid, planetOutline, ribbonOutline, textOutline } from 'ionicons/icons';
import { useState, type ReactNode } from 'react';
import { PageTitle, SectionHead, type Tone } from '../ui/SectionHead';

const SECTION_ICONS: Record<string, [string, Tone]> = {
  places: [locationOutline, 'amber'], astronomy: [planetOutline, 'violet'], fonts: [textOutline, 'teal'],
  software: [codeSlashOutline, 'amber'], android: [logoAndroid, 'violet'], licences: [documentTextOutline, 'teal'],
};
import credits from '../data/credits.json';
import { fill, useStrings } from '../i18n';
import css from './screens.module.css';

// Built by scripts/credits/build.mjs from node_modules and the Android build.
// Licence names and texts stay in their original English.
const LICENCE_NAMES: Record<string, string> = {
  ...Object.fromEntries(Object.entries(credits.licences).map(([id, l]) => [id, l.name])),
  androidSdk: 'Android Software Development Kit License',
  ccby4: 'Creative Commons Attribution 4.0',
};
/** Notices Google ships inside its Android libraries: ~0.5 MB, so fetched only when opened. */
const NOTICES_URL = '/licenses/android-notices.json';

interface Notices {
  components: { name: string; texts: number[] }[];
  texts: string[];
}
type NoticeState = 'idle' | 'loading' | 'error' | Notices;

const licenceList = (ids: string[]) => ids.map(id => LICENCE_NAMES[id] ?? id).join(', ');

/** Licence files are hard-wrapped for 80 columns; reflow each paragraph so it reads on a phone. */
function LicenceText({ text }: { text: string }) {
  const paras = text.split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
  return (
    <div className={css.creditText} lang="en">
      {paras.map((p, i) => <p key={i}>{p}</p>)}
    </div>
  );
}

function Entry({ name, version, lines, last }: { name: string; version?: string; lines: string[]; last?: boolean }) {
  return (
    <IonItem lines={last ? 'none' : 'full'}>
      <IonLabel className="ion-text-wrap">
        <h3 className={css.creditName}>
          {name}
          {version && <span className={css.creditVersion}> {version}</span>}
        </h3>
        {lines.map(l => <p key={l} className={css.creditLine}>{l}</p>)}
      </IonLabel>
    </IonItem>
  );
}

function LinkOut({ href, children }: { href: string; children: ReactNode }) {
  return <a className={css.creditLink} href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export function Credits() {
  const strings = useStrings();
  const s = strings.credits;
  const [notices, setNotices] = useState<NoticeState>('idle');

  const loadNotices = async () => {
    if (notices === 'loading' || typeof notices === 'object') return;
    setNotices('loading');
    try {
      const res = await fetch(NOTICES_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setNotices((await res.json()) as Notices);
    } catch {
      setNotices('error');
    }
  };

  const section = (id: string, label: string, children: ReactNode, note?: string) => (
    <section className={css.menuSection} aria-labelledby={`credits-${id}`}>
      <SectionHead id={`credits-${id}`} icon={SECTION_ICONS[id]?.[0]} tone={SECTION_ICONS[id]?.[1]} title={label} />
      {note && <p className={`small ${css.creditNote}`}>{note}</p>}
      {children}
    </section>
  );

  const a = credits.astronomy;
  return (
    <div className="screen fade-up" style={{ gap: 22, maxWidth: 720 }}>
      <div className={css.pageHead}>
        <div className="eyebrow">{strings.legal.kicker}</div>
        <PageTitle icon={ribbonOutline} title={s.title} />
        <p className="body" style={{ margin: 0 }}>{s.intro}</p>
        <p className="small" style={{ margin: 0 }}>{s.disclaimer}</p>
      </div>

      {section('places', s.places, (
        <IonList lines="full" className={css.menuList}>
          <IonItem lines="none">
            <IonLabel className="ion-text-wrap">
              <h3 className={css.creditName}>{credits.data.name}</h3>
              <p className={css.creditLine}>{s.geonames}</p>
              <p className={css.creditLinks}>
                <LinkOut href={credits.data.url}>{s.geonamesLink}</LinkOut>
                <LinkOut href={credits.data.licenceUrl}>{s.ccLink}</LinkOut>
              </p>
            </IonLabel>
          </IonItem>
        </IonList>
      ))}

      {section('astronomy', s.astronomy, (
        <IonList lines="full" className={css.menuList}>
          <Entry name="Astronomy Engine" version={a.version} lines={[a.copyright, LICENCE_NAMES[a.licence]]} last />
        </IonList>
      ), s.astronomyCopy)}

      {section('fonts', s.fonts, (
        <IonList lines="full" className={css.menuList}>
          {credits.fonts.map((f, i) => (
            <Entry key={f.name} name={f.name} lines={[f.copyright, LICENCE_NAMES[f.licence]]} last={i === credits.fonts.length - 1} />
          ))}
        </IonList>
      ))}

      {section('software', s.software, (
        <IonList lines="full" className={css.menuList}>
          {credits.web.map((p, i) => (
            <Entry key={p.name} name={p.name} version={p.version} lines={[p.copyright, LICENCE_NAMES[p.licence]]} last={i === credits.web.length - 1} />
          ))}
        </IonList>
      ), s.softwareCopy)}

      {section('android', s.android, (
        <IonAccordionGroup multiple className={`${css.menuList} menu-card`}>
          {credits.android.map((g, i) => (
            <IonAccordion key={g.name} value={g.name} className={css.menuAccordion}>
              <IonItem slot="header" lines={i === credits.android.length - 1 ? 'none' : 'full'}>
                <IonLabel className="ion-text-wrap">
                  <h3 className={css.creditName}>{g.name}</h3>
                  {'by' in g && g.by && <p className={css.creditLine}>{g.by}</p>}
                  <p className={css.creditLine}>{licenceList(g.licences)}</p>
                  <p className={css.creditLine}>{g.libraries.length === 1 ? s.libraryOne : fill(s.libraryCount, { count: g.libraries.length })}</p>
                </IonLabel>
              </IonItem>
              <ul slot="content" className={css.creditLibraries}>
                {g.libraries.map(l => (
                  <li key={l.id}>
                    <code>{l.id}</code>
                    {g.licences.length > 1 && <span className={css.creditVersion}> · {LICENCE_NAMES[l.licence]}</span>}
                  </li>
                ))}
              </ul>
            </IonAccordion>
          ))}
        </IonAccordionGroup>
      ), s.androidCopy)}

      {section('licences', s.licences, (
        <>
        <IonAccordionGroup
          multiple
          className={`${css.menuList} menu-card`}
          onIonChange={e => {
            const open = ([] as unknown[]).concat(e.detail.value ?? []);
            if (open.includes('google')) void loadNotices();
          }}
        >
          {Object.entries(credits.licences).map(([id, l]) => (
            <IonAccordion key={id} value={id} className={css.menuAccordion}>
              <IonItem slot="header" lines="full"><IonLabel className="ion-text-wrap">{l.name}</IonLabel></IonItem>
              <div slot="content"><LicenceText text={l.text} /></div>
            </IonAccordion>
          ))}
          <IonAccordion value="google" className={css.menuAccordion}>
            <IonItem slot="header" lines="none">
              <IonLabel className="ion-text-wrap">
                <h3 className={css.creditName}>{s.google}</h3>
                <p className={css.creditLine}>{fill(s.googleCopy, { count: credits.googleComponents })}</p>
              </IonLabel>
            </IonItem>
            <div slot="content" className={css.creditNotices}>
              {(notices === 'idle' || notices === 'loading') && (
                <p className="small" role="status" style={{ display: 'flex', alignItems: 'center', gap: 10, margin: 0 }}>
                  <IonSpinner name="dots" aria-hidden="true" />{s.loading}
                </p>
              )}
              {notices === 'error' && (
                <>
                  <IonText color="danger"><p className="small" role="alert" style={{ margin: 0 }}>{s.loadFailed}</p></IonText>
                  <IonButton size="small" fill="outline" onClick={() => void loadNotices()}>{s.retry}</IonButton>
                </>
              )}
              {typeof notices === 'object' && notices.components.map(c => (
                <details key={c.name} className={css.creditDetails}>
                  <summary>{c.name}</summary>
                  {c.texts.map(t => <LicenceText key={t} text={notices.texts[t]} />)}
                </details>
              ))}
            </div>
          </IonAccordion>
        </IonAccordionGroup>
        <IonList lines="none" className={css.menuList}>
          <IonItem href={credits.androidSdkTermsUrl} target="_blank" rel="noopener noreferrer" detail>
            <IonLabel className="ion-text-wrap">{s.sdkTerms}</IonLabel>
          </IonItem>
        </IonList>
        </>
      ), s.licencesCopy)}
    </div>
  );
}
