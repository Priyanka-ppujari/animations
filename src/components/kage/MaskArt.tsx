import { useId } from "react";

export type MaskKind = "ko-omote" | "hannya" | "kitsune" | "oni" | "tengu";

type MaskArtProps = {
  kind: MaskKind;
  className?: string;
  title?: string;
};

// Hand-drawn vector masks on transparent backgrounds. Palette: gofun ivory, ink, violet, indigo, gold. No red.
export function MaskArt({ kind, className, title }: MaskArtProps) {
  const raw = useId();
  const id = raw.replace(/[^a-zA-Z0-9]/g, "");
  const Body = BODIES[kind];
  return (
    <svg
      viewBox="0 0 200 260"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
        <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#05040a" floodOpacity="0.55" />
        </filter>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4e2a8" />
          <stop offset="0.45" stopColor="#c9a35a" />
          <stop offset="1" stopColor="#7c5f2a" />
        </linearGradient>
        <radialGradient id={`${id}-sheen`} cx="0.38" cy="0.28" r="0.55">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <Body id={id} />
    </svg>
  );
}

type BodyProps = { id: string };

const IVORY_STOPS = (
  <>
    <stop offset="0" stopColor="#fbf7ef" />
    <stop offset="0.6" stopColor="#e9e1d2" />
    <stop offset="1" stopColor="#bfb39f" />
  </>
);

function Cords({ color = "#6b4fa0" }: { color?: string }) {
  return (
    <g fill="none" stroke={color} strokeLinecap="round">
      <path d="M30 104 C14 112 10 140 18 172 C22 190 16 206 10 220" strokeWidth="3" />
      <path d="M170 104 C186 112 190 140 182 172 C178 190 184 206 190 220" strokeWidth="3" />
      <path d="M10 220 l-3 18 M10 220 l1 19 M10 220 l5 17" strokeWidth="1.2" opacity="0.85" />
      <path d="M190 220 l3 18 M190 220 l-1 19 M190 220 l-5 17" strokeWidth="1.2" opacity="0.85" />
    </g>
  );
}

// Face outlines, shared by the fill and by the clip that keeps highlights inside the face.
const FACE = {
  koOmote: "M100 16 C152 16 172 60 172 112 C172 172 146 232 100 246 C54 232 28 172 28 112 C28 60 48 16 100 16Z",
  hannya: "M100 30 C148 30 170 70 170 116 C170 176 146 232 100 248 C54 232 30 176 30 116 C30 70 52 30 100 30Z",
  kitsune:
    "M40 18 L74 66 C88 60 112 60 126 66 L160 18 C170 56 172 92 164 122 C156 160 128 210 100 250 C72 210 44 160 36 122 C28 92 30 56 40 18Z",
  oni: "M100 34 C150 34 176 72 176 120 C176 180 148 236 100 248 C52 236 24 180 24 120 C24 72 50 34 100 34Z",
  tengu: "M100 20 C150 20 172 62 172 112 C172 170 146 228 100 244 C54 228 28 170 28 112 C28 62 50 20 100 20Z",
};

function FaceClip({ id, d }: { id: string; d: string }) {
  return (
    <clipPath id={`${id}-face`}>
      <path d={d} />
    </clipPath>
  );
}

function KoOmote({ id }: BodyProps) {
  return (
    <g filter={`url(#${id}-shadow)`}>
      <defs>
        <radialGradient id={`${id}-skin`} cx="0.5" cy="0.42" r="0.62">
          {IVORY_STOPS}
        </radialGradient>
        <FaceClip id={id} d={FACE.koOmote} />
      </defs>
      <Cords />
      <path d={FACE.koOmote} fill={`url(#${id}-skin)`} />
      {/* centre-parted hair */}
      <path d="M100 18 C66 18 42 34 33 72 C48 52 70 42 99 40Z" fill="#14111b" />
      <path d="M100 18 C134 18 158 34 167 72 C152 52 130 42 101 40Z" fill="#14111b" />
      <g stroke="#14111b" strokeWidth="0.9" fill="none" opacity="0.9">
        <path d="M99 40 C80 44 62 54 46 74" />
        <path d="M99 41 C84 47 70 58 54 80" />
        <path d="M101 40 C120 44 138 54 154 74" />
        <path d="M101 41 C116 47 130 58 146 80" />
      </g>
      {/* hikimayu: soft painted brows high on the forehead */}
      <g filter={`url(#${id}-soft)`} fill="#5d5076" opacity="0.8">
        <ellipse cx="72" cy="70" rx="13" ry="5.5" />
        <ellipse cx="128" cy="70" rx="13" ry="5.5" />
      </g>
      {/* eyes */}
      <path d="M56 113 Q71 104 87 113 Q71 119 56 113Z" fill="#14111b" />
      <path d="M113 113 Q129 104 144 113 Q129 119 113 113Z" fill="#14111b" />
      <circle cx="73" cy="112" r="2.6" fill="#c9b8f2" />
      <circle cx="127" cy="112" r="2.6" fill="#c9b8f2" />
      {/* nose and cheek shading */}
      <path d="M100 104 C98 128 96 146 92 156 Q100 160 108 156 C104 146 102 128 100 104" fill="#d8cdbb" opacity="0.7" />
      <ellipse cx="64" cy="148" rx="20" ry="13" fill="#b9a7ee" opacity="0.12" filter={`url(#${id}-soft)`} />
      <ellipse cx="136" cy="148" rx="20" ry="13" fill="#b9a7ee" opacity="0.12" filter={`url(#${id}-soft)`} />
      {/* lips with blackened teeth */}
      <path d="M86 178 Q100 168 114 178 Q100 190 86 178Z" fill="#5b3f8c" />
      <path d="M90 178 Q100 175 110 178 Q100 181 90 178Z" fill="#14111b" />
      <ellipse cx="82" cy="70" rx="58" ry="62" fill={`url(#${id}-sheen)`} clipPath={`url(#${id}-face)`} />
      <path d={FACE.koOmote} fill="none" stroke="#a89b85" strokeWidth="1.2" />
    </g>
  );
}

function Hannya({ id }: BodyProps) {
  return (
    <g filter={`url(#${id}-shadow)`}>
      <defs>
        <radialGradient id={`${id}-skin`} cx="0.5" cy="0.45" r="0.62">
          <stop offset="0" stopColor="#f3eef8" />
          <stop offset="0.6" stopColor="#d9d0e6" />
          <stop offset="1" stopColor="#9d90b4" />
        </radialGradient>
        <FaceClip id={id} d={FACE.hannya} />
      </defs>
      {/* horns */}
      <path d="M58 64 C44 40 30 22 12 8 C34 12 58 30 74 56Z" fill={`url(#${id}-gold)`} />
      <path d="M142 64 C156 40 170 22 188 8 C166 12 142 30 126 56Z" fill={`url(#${id}-gold)`} />
      <path d={FACE.hannya} fill={`url(#${id}-skin)`} />
      {/* wild hair */}
      <g stroke="#14111b" strokeWidth="1.3" fill="none" strokeLinecap="round">
        <path d="M100 32 C84 40 70 44 58 60" />
        <path d="M100 32 C116 40 130 44 142 60" />
        <path d="M92 33 C80 46 72 56 66 72" />
        <path d="M108 33 C120 46 128 56 134 72" />
        <path d="M96 33 C90 44 86 52 84 64" />
        <path d="M104 33 C110 44 114 52 116 64" />
      </g>
      {/* knotted brows */}
      <path d="M50 86 C62 74 78 76 92 94 C80 90 66 88 50 86Z" fill="#14111b" />
      <path d="M150 86 C138 74 122 76 108 94 C120 90 134 88 150 86Z" fill="#14111b" />
      <path d="M92 96 C96 88 104 88 108 96" stroke="#7c6c95" strokeWidth="1.4" fill="none" />
      {/* metal eyes */}
      <path d="M52 108 L88 104 L82 122 L56 120Z" fill={`url(#${id}-gold)`} />
      <path d="M148 108 L112 104 L118 122 L144 120Z" fill={`url(#${id}-gold)`} />
      <circle cx="74" cy="112" r="4.4" fill="#14111b" />
      <circle cx="126" cy="112" r="4.4" fill="#14111b" />
      {/* nose and cheek furrows */}
      <path d="M100 116 C96 136 88 148 86 154 Q100 160 114 154 C112 148 104 136 100 116" fill="#bdb0d0" />
      <path d="M62 134 C66 150 64 162 56 172" stroke="#8c7ea6" strokeWidth="1.5" fill="none" />
      <path d="M138 134 C134 150 136 162 144 172" stroke="#8c7ea6" strokeWidth="1.5" fill="none" />
      {/* grimace */}
      <path d="M46 168 C70 178 130 178 154 168 C150 206 128 232 100 234 C72 232 50 206 46 168Z" fill="#1b1530" />
      <path d="M58 174 L64 186 L70 175 L78 187 L86 176 L94 188 L100 177 L106 188 L114 176 L122 187 L130 175 L136 186 L142 174Z" fill="#efe9f6" />
      <path d="M58 176 L66 206 L72 178Z" fill={`url(#${id}-gold)`} />
      <path d="M142 176 L134 206 L128 178Z" fill={`url(#${id}-gold)`} />
      <path d="M78 222 Q100 214 122 222" stroke="#efe9f6" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="80" cy="76" rx="56" ry="58" fill={`url(#${id}-sheen)`} clipPath={`url(#${id}-face)`} />
    </g>
  );
}

function Kitsune({ id }: BodyProps) {
  return (
    <g filter={`url(#${id}-shadow)`}>
      <defs>
        <radialGradient id={`${id}-skin`} cx="0.5" cy="0.4" r="0.66">
          {IVORY_STOPS}
        </radialGradient>
        <FaceClip id={id} d={FACE.kitsune} />
      </defs>
      <Cords color="#c9a35a" />
      <path d={FACE.kitsune} fill={`url(#${id}-skin)`} />
      {/* ears */}
      <path d="M46 32 L68 64 C60 68 54 74 50 80 C46 64 44 48 46 32Z" fill="#6b4fa0" />
      <path d="M154 32 L132 64 C140 68 146 74 150 80 C154 64 156 48 154 32Z" fill="#6b4fa0" />
      {/* flame markings */}
      <path d="M100 70 C92 82 92 96 100 106 C108 96 108 82 100 70Z" fill={`url(#${id}-gold)`} />
      <path d="M100 82 C97 88 97 94 100 99 C103 94 103 88 100 82Z" fill="#6b4fa0" />
      <path d="M44 100 C56 92 74 94 86 108 C70 104 58 106 48 116 C50 110 48 104 44 100Z" fill="#6b4fa0" />
      <path d="M156 100 C144 92 126 94 114 108 C130 104 142 106 152 116 C150 110 152 104 156 100Z" fill="#6b4fa0" />
      {/* closed, smiling eyes */}
      <path d="M58 118 Q72 108 86 118" stroke="#14111b" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M114 118 Q128 108 142 118" stroke="#14111b" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M60 124 Q74 128 86 122" stroke={`url(#${id}-gold)`} strokeWidth="1.6" fill="none" />
      <path d="M140 124 Q126 128 114 122" stroke={`url(#${id}-gold)`} strokeWidth="1.6" fill="none" />
      {/* cheek swirls */}
      <path d="M58 150 C64 140 76 142 76 152 C76 160 66 160 66 154" stroke="#6b4fa0" strokeWidth="2" fill="none" />
      <path d="M142 150 C136 140 124 142 124 152 C124 160 134 160 134 154" stroke="#6b4fa0" strokeWidth="2" fill="none" />
      {/* snout */}
      <path d="M100 120 C94 160 92 200 100 232 C108 200 106 160 100 120Z" fill="#d8cdbb" opacity="0.8" />
      <ellipse cx="100" cy="234" rx="8" ry="6" fill="#14111b" />
      <path d="M84 214 Q100 226 116 214" stroke="#14111b" strokeWidth="1.6" fill="none" />
      <g fill="#14111b">
        <circle cx="80" cy="200" r="1.5" />
        <circle cx="76" cy="206" r="1.5" />
        <circle cx="120" cy="200" r="1.5" />
        <circle cx="124" cy="206" r="1.5" />
      </g>
      <ellipse cx="82" cy="80" rx="50" ry="56" fill={`url(#${id}-sheen)`} clipPath={`url(#${id}-face)`} />
    </g>
  );
}

function Oni({ id }: BodyProps) {
  return (
    <g filter={`url(#${id}-shadow)`}>
      <defs>
        <radialGradient id={`${id}-skin`} cx="0.5" cy="0.42" r="0.64">
          <stop offset="0" stopColor="#6f8fd0" />
          <stop offset="0.6" stopColor="#3f5a9c" />
          <stop offset="1" stopColor="#1e2a55" />
        </radialGradient>
        <FaceClip id={id} d={FACE.oni} />
      </defs>
      <path d="M62 52 C58 32 60 18 68 6 C74 22 80 36 82 50Z" fill="#efe6d2" />
      <path d="M138 52 C142 32 140 18 132 6 C126 22 120 36 118 50Z" fill="#efe6d2" />
      <path d={FACE.oni} fill={`url(#${id}-skin)`} />
      <path d="M38 76 C50 46 76 36 100 36 C124 36 150 46 162 76 C140 62 120 58 100 60 C80 58 60 62 38 76Z" fill="#14111b" />
      {/* brows */}
      <path d="M44 98 C58 80 80 82 94 98 L84 104 C72 96 60 96 50 104Z" fill="#14111b" />
      <path d="M156 98 C142 80 120 82 106 98 L116 104 C128 96 140 96 150 104Z" fill="#14111b" />
      <path d="M46 99 C60 86 78 88 90 99" stroke={`url(#${id}-gold)`} strokeWidth="1.4" fill="none" />
      <path d="M154 99 C140 86 122 88 110 99" stroke={`url(#${id}-gold)`} strokeWidth="1.4" fill="none" />
      {/* bulging eyes */}
      <ellipse cx="70" cy="120" rx="15" ry="12" fill={`url(#${id}-gold)`} />
      <ellipse cx="130" cy="120" rx="15" ry="12" fill={`url(#${id}-gold)`} />
      <circle cx="72" cy="121" r="5.5" fill="#14111b" />
      <circle cx="128" cy="121" r="5.5" fill="#14111b" />
      {/* nose */}
      <path d="M88 132 C88 150 80 158 84 164 Q100 172 116 164 C120 158 112 150 112 132Z" fill="#2c4280" />
      <circle cx="91" cy="162" r="3.6" fill="#14111b" />
      <circle cx="109" cy="162" r="3.6" fill="#14111b" />
      {/* mouth with upward fangs */}
      <path d="M58 184 C78 176 122 176 142 184 C136 210 120 222 100 222 C80 222 64 210 58 184Z" fill="#141029" />
      <path d="M68 210 L72 182 L80 212Z" fill="#efe6d2" />
      <path d="M132 210 L128 182 L120 212Z" fill="#efe6d2" />
      <path d="M84 186 h32 v8 h-32z" fill={`url(#${id}-gold)`} />
      <ellipse cx="78" cy="84" rx="54" ry="54" fill={`url(#${id}-sheen)`} opacity="0.6" clipPath={`url(#${id}-face)`} />
    </g>
  );
}

function Tengu({ id }: BodyProps) {
  return (
    <g filter={`url(#${id}-shadow)`}>
      <defs>
        <radialGradient id={`${id}-skin`} cx="0.42" cy="0.36" r="0.7">
          <stop offset="0" stopColor="#3a3346" />
          <stop offset="0.55" stopColor="#1d1826" />
          <stop offset="1" stopColor="#0a080f" />
        </radialGradient>
        <FaceClip id={id} d={FACE.tengu} />
      </defs>
      <path d={FACE.tengu} fill={`url(#${id}-skin)`} />
      {/* gold brows */}
      <path d="M40 86 C56 66 80 68 94 88 C78 84 60 84 40 86Z" fill={`url(#${id}-gold)`} />
      <path d="M160 86 C144 66 120 68 106 88 C122 84 140 84 160 86Z" fill={`url(#${id}-gold)`} />
      {/* eyes */}
      <path d="M54 104 Q72 94 90 106 Q72 114 54 104Z" fill="#efe6d2" />
      <path d="M146 104 Q128 94 110 106 Q128 114 146 104Z" fill="#efe6d2" />
      <circle cx="73" cy="104" r="4.4" fill="#0a080f" />
      <circle cx="127" cy="104" r="4.4" fill="#0a080f" />
      {/* long nose, foreshortened toward the viewer */}
      <path d="M92 104 C90 140 92 172 100 206 C108 172 110 140 108 104 Q100 98 92 104Z" fill="#2c2537" />
      <path d="M96 108 C95 140 97 170 100 200" stroke="#7f7394" strokeWidth="1.6" fill="none" opacity="0.8" />
      <ellipse cx="100" cy="206" rx="9" ry="6" fill="#3a3346" />
      {/* moustache and beard in gold line */}
      <g stroke={`url(#${id}-gold)`} strokeWidth="1.6" fill="none" strokeLinecap="round">
        <path d="M86 214 C74 216 64 224 56 236" />
        <path d="M114 214 C126 216 136 224 144 236" />
        <path d="M90 222 C84 230 80 238 78 246" />
        <path d="M110 222 C116 230 120 238 122 246" />
        <path d="M100 224 L100 248" />
      </g>
      <path d="M86 218 Q100 212 114 218" stroke="#0a080f" strokeWidth="3" fill="none" />
      <ellipse cx="76" cy="70" rx="48" ry="50" fill={`url(#${id}-sheen)`} opacity="0.35" clipPath={`url(#${id}-face)`} />
    </g>
  );
}

const BODIES: Record<MaskKind, (props: BodyProps) => React.JSX.Element> = {
  "ko-omote": KoOmote,
  hannya: Hannya,
  kitsune: Kitsune,
  oni: Oni,
  tengu: Tengu,
};
