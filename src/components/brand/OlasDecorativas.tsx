type TonoOlas = "shop" | "salon" | "nails";

/** Motivos de ola y espuma para las superficies editoriales de la landing. */
export function OlasDecorativas({ tono }: { tono: TonoOlas }) {
  return (
    <>
      <svg className={`home-section-wave home-section-wave--top home-section-wave--${tono}`} viewBox="0 0 1100 460" aria-hidden="true" focusable="false">
        <path className="home-section-wave-water" d="M630 0h470v460H970c-75-14-111-43-127-89-17-51-28-117-68-159-50-52-120-42-160-101C586 68 590 34 630 0Z" />
        <path className="home-section-wave-highlight" d="M620 0c-35 38-38 70-5 115 41 55 111 48 162 101 40 42 51 108 68 159 16 46 52 75 127 89" />
        <path className="home-section-wave-ribbon" d="M600 0c-35 46-32 82 5 128 43 54 114 51 163 101 42 43 56 109 73 157 17 48 58 80 132 94" />
        <g className="home-section-wave-ripples">
          <circle cx="1060" cy="58" r="35" />
          <circle cx="1060" cy="58" r="68" />
          <circle cx="1060" cy="58" r="101" />
          <circle cx="1060" cy="58" r="134" />
          <circle cx="1060" cy="58" r="167" />
        </g>
      </svg>
      <svg className={`home-section-wave home-section-wave--bottom home-section-wave--${tono}`} viewBox="0 0 720 190" aria-hidden="true" focusable="false">
        <path className="home-section-wave-bottom-fill" d="M0 96c106-34 170-9 258 4 94 15 135 5 211-23 99-36 171-24 251 5v108H0Z" />
        <path className="home-section-wave-bottom-line" d="M-20 88c108-34 174-11 265 3 91 15 133 3 210-25 100-36 170-24 251 5" />
        <path className="home-section-wave-bottom-line home-section-wave-bottom-line--soft" d="M-20 125c110-29 166-5 249 10 96 18 143 14 227-12 98-31 170-20 250 9" />
      </svg>
    </>
  );
}
