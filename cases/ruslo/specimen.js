// Lettering, type and card use their own viewBoxes. Keeping the construction
// lines inside these boxes keeps each point attached when the layout stacks.
const each = (xs, draw) => xs.map(draw).join('');

function lettering() {
  const point = ([x,y]) => [1.36*(17+x-.122*y), 1.36*(1+y)];
  const curve = [[98,138],[98,152],[111,163],[134,163],[160,163],[177,151],[193,114]].map(point);
  return `<svg viewBox="0 0 816 228.48" role="img" aria-label="Леттеринг слова «русло»">
    <image href="./art/word.svg" width="816" height="228.48" />
    <g class="sp-guides" stroke-width="1.2">
      ${each([3,101,163],y => `<g transform="translate(0 ${point([0,y])[1]})">
        <path opacity=".55" d="M0 0H832" />
        <path stroke="currentColor" stroke-width="1.5" d="M-7 0h14M0 -7v14M825 0h14M832 -7v14" />
      </g>`)}
      <path stroke-dasharray="6 5" opacity=".68" d="${each([21,51,408,438],x=>`M${point([x,-12])}L${point([x,171])}`)}"/>
      <path stroke-width="1.6" d="${each([[0,1],[2,4],[5,6]],([i,j])=>`M${curve[i]}L${curve[j]}`)}"/>
      <g stroke="currentColor" stroke-width="1.6">
        ${each(curve,([x,y],i) => i % 3 === 0
          ? `<rect fill="#d0fa53" x="${x-5.5}" y="${y-5.5}" width="11" height="11"/>`
          : `<circle fill="#fff5d9" cx="${x}" cy="${y}" r="4"/>`)}
      </g>
    </g>
  </svg>`;
}

function coordinates() {
  return `<svg viewBox="0 0 389 208">
    <text y="83" textLength="388.8" lengthAdjust="spacingAndGlyphs">56.337° N</text>
    <text y="179" textLength="388.8" lengthAdjust="spacingAndGlyphs">43.979° E</text>
    <g class="sp-guides">
      <path opacity=".54" stroke-dasharray="6 6" stroke-width="1.1"
        d="${each(Array.from({length:10},(_,i)=>i*43.2),x=>`M${x} 0V208`)}"/>
      <path opacity=".5" d="M0 85H389M0 181H389"/>
    </g>
  </svg>`;
}

function businessCard() {
  const cols = [56,312,389,1064].map(v=>v*.7);
  const rows = [42.7,200.2,350,402];
  return `<svg viewBox="0 0 784 448" role="img" aria-label="Оборот визитки с именем и контактами ГИС-специалиста">
    <image href="./art/back.webp" width="784" height="448"/>
    <g class="sp-guides">
      <path opacity=".85" stroke-width="1.6" stroke-dasharray="6 5"
        d="${each(cols,x=>`M${x} -48V496`)}${each(rows,y=>`M-24 ${y}H808`)}"/>
      <g stroke="currentColor" stroke-width="1.5" fill="#d0fa53">
        ${each(cols.slice(1,3),x=>each(rows.slice(1,3),y=>`<circle cx="${x}" cy="${y}" r="5.5"/>`))}
      </g>
    </g>
  </svg>`;
}

export function specimen(host) {
  host.innerHTML = `
    <div class="sp-board">
      <div class="sp-letter"><span>ЛЕТТЕРИНГ</span>${lettering()}</div>
      <div class="sp-mono"><span>IBM PLEX MONO</span>${coordinates()}</div>
      <div class="sp-rivers"><span>LITERATA</span>
        <svg viewBox="0 0 389 208"><text y="83">Волга</text><text y="179">Ока</text></svg>
      </div>
      <div class="sp-print">
        <span>GOLOS TEXT</span>${businessCard()}
        <div class="sp-size"><span>87,5 × 50 мм</span><span>7 : 4</span></div>
      </div>
    </div>`;
}
