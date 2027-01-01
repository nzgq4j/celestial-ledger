import '@fontsource/cormorant-garamond/700.css';
import { IonButton, IonIcon } from '@ionic/react';
import { volumeHighOutline, volumeMuteOutline } from 'ionicons/icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { answerBag } from '../ask/bag';
import { createGlobe, type Globe } from '../ask/globe';
import { REVEAL } from '../ask/motion';
import { mayNeedPermission, onShake, requestMotion } from '../ask/shake';
import { createSound, soundOn } from '../ask/sound';
import { fill, useStrings } from '../i18n';
import { tap } from '../platform/native';
import { useApp } from '../state/store';
import { askShareUrl } from '../ui/sharePageUrl';
import { renderAskCard } from '../ui/askCard';
import { ShareButton } from '../ui/ShareSheet';
import css from './askAtlas.module.css';

/**
 * Ask the Atlas: the person thinks of a question and taps the globe (or shakes the phone), and one of
 * twenty answers rises through the liquid. Nothing is typed, saved or sent.
 */
export function AskAtlas() {
  const app = useApp();
  const s = useStrings().ask;
  const ball = useRef<HTMLSpanElement>(null);
  const globe = useRef<Globe | null>(null);
  const [draw] = useState(() => answerBag(s.answers.length));
  const [sound] = useState(createSound);
  const [loud, setLoud] = useState(soundOn);
  const [answer, setAnswer] = useState<number | null>(null);
  const [asked, setAsked] = useState(false);
  /** The latest answer on the die, kept apart from the drawing so a globe made later shows it too. */
  const said = useRef<{ words: string; at: number } | null>(null);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  // The drawing is made again if the phone takes it away (up to three times), and the words simply
  // appear on a device that cannot draw it.
  const [attempt, setAttempt] = useState(0);
  const [plain, setPlain] = useState(false);
  // 'on' once the device sends motion readings; 'ask' when none come and the person may have to allow them (iPhone).
  const [shake, setShake] = useState<'wait' | 'ask' | 'on'>('wait');

  useEffect(() => {
    const host = ball.current;
    if (!host) return;
    let alive = true;
    const face = document.fonts.load("700 40px 'Cormorant Garamond'", 'AÉŒ');
    void face.catch(() => undefined).then(() => {
      if (!alive) return;
      try {
        globe.current = createGlobe(host, () => { if (attempt < 3) setAttempt(attempt + 1); else setPlain(true); });
        if (said.current) globe.current.ask(said.current.words, (performance.now() - said.current.at) / 1000);
      } catch { setPlain(true); }
    });
    return () => { alive = false; globe.current?.destroy(); globe.current = null; };
  }, [attempt]);
  useEffect(() => () => { clearTimeout(timer.current); busy.current = false; sound.stop(); }, [sound]);

  const ask = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    const i = draw();
    setAsked(true); setAnswer(null);
    said.current = { words: s.answers[i].toLocaleUpperCase(app.locale), at: performance.now() };
    globe.current?.ask(said.current.words);
    sound.play();
    void tap();
    timer.current = setTimeout(() => { busy.current = false; setAnswer(i); void tap(); }, REVEAL * 1000);
  }, [app.locale, draw, s.answers, sound]);

  const latest = useRef(ask);
  useEffect(() => { latest.current = ask; }, [ask]);
  useEffect(() => {
    // A shake while a window such as Share is open is not a question.
    const stop = onShake(() => { if (!document.querySelector('ion-modal.show-modal')) latest.current(); }, () => setShake('on'));
    const quiet = setTimeout(() => { if (mayNeedPermission()) setShake(was => (was === 'wait' ? 'ask' : was)); }, 800);
    return () => { clearTimeout(quiet); stop(); };
  }, []);
  const allowShake = async () => {
    setShake('wait'); // the first reading turns it on
    if (!(await requestMotion())) app.showToast(s.shakeOff);
  };
  const mute = () => { sound.set(!loud); setLoud(!loud); };

  const words = answer === null ? '' : s.answers[answer];
  const hint = asked ? (answer === null ? '' : shake === 'on' ? s.againShake : s.again) : shake === 'on' ? s.hintShake : s.hint;
  return (
    <section className={`screen ${css.stage}`} aria-labelledby="ask-title">
      <h1 id="ask-title" className={css.title}>{s.name}</h1>
      <div className={css.sky}>
        <button type="button" className={css.ball} onClick={ask} aria-label={s.name} aria-describedby="ask-hint" data-testid="ask-globe">
          <span ref={ball} className={css.drawing} />
          {plain && <span className={css.plain} aria-hidden="true">{words}</span>}
        </button>
      </div>
      <p id="ask-hint" className={css.hint}>{hint}</p>
      <p className={css.said} role="status" data-testid="ask-answer">{words}</p>
      <div className={css.tools}>
        {answer !== null && (
          <ShareButton testId="ask-share" label={s.share} heading={s.share} className={css.tool} content={{
            card: () => renderAskCard({ name: s.name, answer: words, globe: globe.current?.picture(960) ?? null }),
            filename: 'celestial-atlas-answer.png',
            title: fill(s.title, { answer: words }), text: fill(s.text, { answer: words }), summary: s.read,
            url: askShareUrl(answer, app.locale), portraitImage: askShareUrl(answer, app.locale, 'portrait'),
            tags: ['AskTheAtlas', 'CelestialAtlas'],
            toasts: { saved: s.saved, copied: s.copied, failed: s.failed },
          }} />
        )}
        {shake === 'ask' && <IonButton fill="clear" size="small" className={css.shake} onClick={() => void allowShake()}>{s.shakeOn}</IonButton>}
        <IonButton fill="clear" className={`${css.tool} ${css.sound}`} onClick={mute} aria-label={s.sound} aria-pressed={loud} title={s.sound} data-testid="ask-sound">
          <IonIcon slot="icon-only" aria-hidden="true" icon={loud ? volumeHighOutline : volumeMuteOutline} />
        </IonButton>
      </div>
    </section>
  );
}
