export default function Hospital() {
  return (
    <svg
      className="campus"
      viewBox="0 0 720 530"
      aria-label="Illustration of the Harbour hospital campus"
      role="img"
    >
      <defs>
        <pattern
          id="glass"
          width="34"
          height="43"
          patternUnits="userSpaceOnUse"
        >
          <rect width="34" height="43" fill="#b6dcd4" />
          <path fill="#306270" d="M3 6h26v25H3z" />
          <path d="M5 8h22v3H5zM15 9h2v22h-2z" fill="#6b9e9e" />
          <path stroke="#ecf5e6" strokeWidth="4" d="M0 37h34" />
        </pattern>
        <pattern id="fin" width="14" height="20" patternUnits="userSpaceOnUse">
          <rect width="14" height="20" fill="#215166" />
          <rect width="5" height="20" fill="#699f9d" />
        </pattern>
        <g id="tree">
          <path d="M0 0c-41-7-24-93 0-98 25 0 43 90 0 98" fill="#39837f" />
          <path
            d="M0 28v-98m0 46 13-20M0-38l-12-17"
            stroke="#123e4c"
            strokeWidth="3"
            fill="none"
          />
        </g>
      </defs>
      <circle className="sun" cx="458" cy="214" r="175" fill="#fff1c9" />
      <path
        d="M0 351h52v-97h49v56h39v-97h85v90h40v85h310V274h42v-59h49v80h54v210H0"
        fill="#a6ceca"
      />
      <path
        className="cloud-line"
        stroke="#f6f8e9"
        strokeWidth="3"
        d="M35 163h175m-87-13h124m275-16h134m-95 13h134M0 245h73"
      />
      <path
        className="gulls"
        stroke="#245564"
        fill="none"
        strokeWidth="2.5"
        d="M150 83q16-3 23 10 7-16 23-17m18-34q12 1 17 10 6-12 17-11m-5 63q12 0 17 9 5-12 16-10"
      />
      <path fill="#43767f" d="M260 125h227v356H260z" />
      <path fill="#e1eee1" d="M240 114h187v347H240z" />
      <path fill="#f6f6e9" d="M265 84h141v33H265z" />
      <path fill="#518887" d="M406 84h45v33h-45z" />
      <path
        stroke="#225467"
        strokeWidth="3"
        d="M387 84V34m-9 23h18m-14-12h10"
      />
      <path fill="url(#fin)" d="M427 120h60v313h-60z" />
      <path fill="url(#glass)" d="M255 172h158v222H255z" />
      <path
        fill="#007568"
        d="M321 122h16v13h13v16h-13v13h-16v-13h-13v-16h13z"
      />
      <path fill="#f2f4e4" d="M54 271h258v201H54zM394 256h236v216H394z" />
      <path
        fill="#2b5b69"
        d="M630 256h39v216h-39zM53 271h259v9H53zM394 256h236v9H394z"
      />
      <path fill="url(#glass)" d="M68 292h223v152H68zM409 277h208v167H409z" />
      <path fill="#225166" d="M229 374h230v98H229z" />
      <path fill="#86bfbb" d="M252 401h185v71H252z" />
      <path
        stroke="#225166"
        strokeWidth="4"
        d="M284 400v73m30-73v73m30-73v73m30-73v73m29-73v73"
      />
      <path
        fill="#faf7e7"
        d="M210 361h270v36H210zM235 395h14v77h-14zM440 395h14v77h-14z"
      />
      <text
        x="345"
        y="385"
        textAnchor="middle"
        fontFamily="Georgia"
        fontWeight="bold"
        letterSpacing="4"
        fontSize="17"
        fill="#123e4c"
      >
        HARBOUR
      </text>
      <path fill="#77ae9e" d="M0 467h720v63H0z" />
      <path fill="#e8edda" d="M269 467h143l84 63H166z" />
      {[12, 76, 152, 523, 591, 682].map((x, i) => (
        <use
          key={x}
          href="#tree"
          transform={
            "translate(" + x + " 445) scale(" + (i % 2 ? 1.24 : 0.89) + ")"
          }
        />
      ))}
      <path
        fill="#175461"
        d="M0 461q35-40 73-12 40-32 77 1 49-28 74 28H0zm467 18q24-47 68-32 39-25 69 3 44-31 116-4v33z"
      />
    </svg>
  );
}
