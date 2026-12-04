import type { ReactNode } from 'react';
import { Moon, Radio, Sparkles, Sparkle, Volume2, VolumeX, Languages, Wind } from 'lucide-react';
import { Candle } from './Atmosphere';
import type { Mode } from '../engine/market';
import type { Dict, Lang } from '../i18n';

interface Props {
  d: Dict;
  lang: Lang;
  setLang: (l: Lang) => void;
  mode: Mode;
  setMode: (m: Mode) => void;
  sfx: boolean;
  setSfx: (on: boolean) => void;
  wind: boolean;
  setWind: (on: boolean) => void;
  touring: boolean;
  onTour: () => void;
}

function Seg<T extends string>({ value, options, onChange, sfx }: { value: T; options: [T, ReactNode][]; onChange: (v: T) => void; sfx?: string }) {
  return (
    <div className="inline-flex shrink-0 rounded border border-gold/30 bg-black/40 p-0.5">
      {options.map(([v, label]) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          data-sfx={sfx}
          className={`px-2 xl:px-3 py-1 rounded text-xs font-semibold tracking-wide transition duration-500 inline-flex items-center gap-1.5 font-display whitespace-nowrap ${
            value === v ? 'bg-bone/12 text-bone shadow-[0_0_12px_-4px_var(--regime)]' : 'text-ash hover:text-bone'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default function TopBar({ d, lang, setLang, mode, setMode, sfx, setSfx, wind, setWind, touring, onTour }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-gold/30 bg-obsidian/80 backdrop-blur shadow-[0_8px_30px_-12px_var(--regime)]">
      <div className="mx-auto max-w-7xl px-3 lg:px-4 py-2.5 lg:py-3 flex flex-wrap md:flex-nowrap items-center gap-2 xl:gap-3">
        <div className="flex items-end gap-2 xl:gap-2.5 mr-auto min-w-0">
          <Candle height={22} className="hidden xl:block -mb-1" />
          <Moon className="h-8 w-8 xl:h-10 xl:w-10 shrink-0 ease-regime self-center" style={{ color: 'var(--regime)', fill: 'var(--regime)', filter: 'drop-shadow(0 0 12px var(--regime))' }} />
          <div className="self-center min-w-0">
            <h1 className="font-deco font-zh-bold text-lg xl:text-2xl leading-none tracking-[0.08em] xl:tracking-[0.12em] metal-gold whitespace-nowrap">{lang === 'zh' ? d.title : d.title.toUpperCase()}</h1>
            <p className="hidden lg:block text-xs xl:text-sm text-ash mt-1 tracking-[0.1em] font-poem italic whitespace-nowrap">{d.subtitle}</p>
          </div>
          <Candle height={30} className="hidden xl:block -mb-1" />
        </div>

        <span className="badge shrink-0 text-xs py-1 px-2.5 font-display tracking-wider" title="Bitcoin">
          ₿ BTC
        </span>
        <Seg
          value={mode}
          onChange={setMode}
          sfx="harp"
          options={[
            ['LIVE', <><Radio className="h-3.5 w-3.5" />{d.live}</>],
            ['SEANCE', <><Sparkles className="h-3.5 w-3.5" />{d.seance}</>],
          ]}
        />
        <button
          className={`btn shrink-0 font-display tracking-wider ${touring ? 'border-blood/70 text-blood shadow-[0_0_14px_-4px_#E11D48]' : 'border-gold/60'}`}
          onClick={(e) => {
            e.stopPropagation();
            onTour();
          }}
          data-sfx="harp"
          data-seq-toggle
          title={d.tour.title}
        >
          <Sparkle className="h-4 w-4 text-gold" />
          <span className="hidden lg:inline">{d.tour.button}</span>
        </button>
        <button className="btn shrink-0" onClick={() => setSfx(!sfx)} title={sfx ? d.audio.sfxOn : d.audio.sfxOff} aria-label={sfx ? d.audio.sfxOn : d.audio.sfxOff} aria-pressed={sfx}>
          {sfx ? <Volume2 className="h-4 w-4 text-gold" /> : <VolumeX className="h-4 w-4 text-ash" />}
        </button>
        <button className="btn shrink-0" onClick={() => setWind(!wind)} title={wind ? d.audio.windOn : d.audio.windOff} aria-label={wind ? d.audio.windOn : d.audio.windOff} aria-pressed={wind}>
          <Wind className={`h-4 w-4 ${wind ? 'text-spectral' : 'text-ash'}`} />
        </button>
        <button
          className="btn shrink-0 font-semibold border-spectral/60 shadow-[0_0_14px_-6px_#8B5CF6]"
          onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
          data-sfx="harp"
          aria-label="Switch language / 切换语言"
        >
          <Languages className="h-4 w-4 text-spectral" />
          <span className={lang === 'en' ? 'text-bone' : 'text-ash'}>EN</span>
          <span className="text-ash">/</span>
          <span className={lang === 'zh' ? 'text-bone' : 'text-ash'}>中文</span>
        </button>
      </div>
    </header>
  );
}
