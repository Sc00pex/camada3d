export default function PrinterIllustration({ small = false }) {
  return (
    <svg
      className={`printer-illustration ${small ? 'small' : ''}`}
      viewBox="0 0 440 350"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bed" x1="70" y1="230" x2="360" y2="320" gradientUnits="userSpaceOnUse">
          <stop stopColor="#557c7f" />
          <stop offset="1" stopColor="#203f43" />
        </linearGradient>
      </defs>
      <ellipse cx="226" cy="309" rx="166" ry="22" fill="#0c2024" opacity=".28" />
      <path
        d="M81 255V58h245v197M103 245V80h201v167"
        stroke="#8aacab"
        strokeWidth="10"
        strokeLinejoin="round"
      />
      <path d="m67 260 237-24 72 37-236 35Z" fill="url(#bed)" stroke="#9bbdbc" strokeWidth="2" />
      <path
        d="m67 260 73 38 236-25v17l-236 26-73-39Z"
        fill="#1b383c"
        stroke="#769b9b"
        strokeWidth="2"
      />
      <path d="M93 117h222" stroke="#526f72" strokeWidth="10" />
      <rect x="179" y="98" width="53" height="42" rx="7" fill="#f79065" />
      <path d="m196 140 10 18 9-18" fill="#f9c5a6" />
      <path d="M205 158v15" stroke="#f79065" strokeWidth="2" strokeDasharray="3 3" />
      <path d="m160 251 44-24 47 24-44 25Z" fill="#ffc49f" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((layer) => (
        <path
          key={layer}
          d={`m160 ${246 - layer * 8} 44-24 47 24-44 25Z`}
          fill="#df7549"
          stroke="#ffbc96"
          strokeWidth="1.5"
        />
      ))}
      <path d="m160 183 44-24 47 24-44 25Z" fill="#ffbb90" stroke="#ffd7bd" strokeWidth="2" />
      <path d="M204 159v49" stroke="#da764b" strokeWidth="1.5" />
      <rect
        x="304"
        y="162"
        width="46"
        height="61"
        rx="6"
        fill="#31565a"
        stroke="#91afae"
        strokeWidth="2"
      />
      <rect x="312" y="171" width="30" height="22" rx="2" fill="#a6cfbc" />
      <path d="M318 181h17" stroke="#46715d" strokeWidth="2" />
      <circle cx="328" cy="209" r="6" fill="#f49a70" />
      <circle cx="115" cy="52" r="26" fill="#284b4e" stroke="#8bacab" strokeWidth="3" />
      <circle cx="115" cy="52" r="13" stroke="#f5a275" strokeWidth="9" />
      <path d="M142 52h33q31 0 31 47" stroke="#f5a275" strokeWidth="2" />
      <path d="M83 317v9m250-32v12" stroke="#0e262a" strokeWidth="12" strokeLinecap="round" />
    </svg>
  );
}
