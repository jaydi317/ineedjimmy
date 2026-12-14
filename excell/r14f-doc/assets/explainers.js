/* Picture explainer drawings (Dec 5 2026). Draws only what is on this page. */
const $id = id => document.getElementById(id) || {setAttribute(){}, set innerHTML(v){}};


{
  const NS = 'http://www.w3.org/2000/svg';
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  // blood vessel zooms: same red cells, more oxygen dots in the chamber
  const cells = [[540,96],[575,128],[612,100],[648,124],[560,112],[630,140]];
  const fill = (id, dy, dots, clip) => {
    const g = $id(id);
    g.setAttribute('clip-path', 'url(#' + clip + ')');
    let h = '';
    for (const [x, y] of cells) h += '<use href="#cell" x="' + x + '" y="' + (y + dy) + '"/>';
    for (let i = 0; i < dots; i++) {
      const x = 528 + rnd() * 124, y = 74 + dy + rnd() * 76;
      h += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.6" fill="#06205C"/>';
    }
    g.innerHTML = h;
  };
  fill('cells1', 0, 7, 'c1');
  fill('cells2', 178, 34, 'c2');

  // dry needling panels: fibres pinched into a knot, then smooth
  const cx = 120, cy = 100;
  const muscle = '<rect x="10" y="38" width="220" height="124" rx="34" fill="#E7A493"/>';
  const fibres = (pinch) => {
    let h = '';
    for (let i = 0; i < 7; i++) {
      const y = 52 + i * 16, py = cy + (y - cy) * pinch;
      h += '<path d="M22 ' + y + ' C 70 ' + y + ', 86 ' + py + ', ' + cx + ' ' + py + ' S 170 ' + y + ', 218 ' + y + '" stroke="#C2705E" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }
    return h;
  };
  const knot = '<circle cx="120" cy="100" r="25" fill="#EF8903"/><circle cx="120" cy="100" r="16" fill="none" stroke="#B35F00" stroke-width="3"/><circle cx="120" cy="100" r="7" fill="#B35F00"/>';
  const needle = '<rect x="114" y="6" width="12" height="26" rx="4" fill="#06205C"/><line x1="120" y1="32" x2="120" y2="96" stroke="#06205C" stroke-width="2.5"/>';
  const twitch = '<g class="x-pulse"><path d="M84 78l-12-8M82 100h-14M84 122l-12 8M156 78l12-8M158 100h14M156 122l12 8" stroke="#06205C" stroke-width="3.5" stroke-linecap="round"/></g>';
  $id('p1').innerHTML = muscle + fibres(0.3) + knot;
  $id('p2').innerHTML = muscle + fibres(0.3) + knot + needle + twitch;
  $id('p3').innerHTML = muscle + fibres(1);
}


{
  // stretching panels: a muscle spring between two bones, drawn short, held, then long
  const spring = (x1, x2, coils, amp, col) => {
    let d = 'M' + x1 + ' 75', n = coils * 2, w = (x2 - x1) / n;
    for (let i = 0; i < n; i++) d += ' L' + (x1 + w * (i + .5)).toFixed(1) + ' ' + (i % 2 ? 75 + amp : 75 - amp) + ' L' + (x1 + w * (i + 1)).toFixed(1) + ' 75';
    return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>';
  };
  const bone = (x) => '<rect x="' + (x - 10) + '" y="30" width="20" height="90" rx="9" fill="#E9EEF7" stroke="#06205C" stroke-width="3"/>';
  const pull = '<path d="M196 75 H226" stroke="#06205C" stroke-width="4"/><path d="M220 68 L230 75 L220 82" fill="#06205C"/>';
  $id('s1').innerHTML = bone(40) + bone(140) + spring(50, 130, 7, 26, '#EF8903');
  $id('s2').innerHTML = bone(40) + bone(180) + spring(50, 170, 7, 18, '#C2705E') + pull.replace(/196/, '192');
  $id('s3').innerHTML = bone(30) + bone(210) + spring(40, 200, 6, 12, '#06205C');
}


{
  const use = (x, y, rot) => '<use href="#v" transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"/>';
  const arc = (x, y, r, col, w) => '<path d="M' + (x - r) + ' ' + y + ' A ' + r + ' ' + r + ' 0 0 0 ' + (x + r) + ' ' + y + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" transform="rotate(-90 ' + x + ' ' + y + ')"/>';
  const ys = [70, 120, 170, 220, 270, 320];
  let L = '', R = '';
  ys.forEach((y, i) => {
    const stuck = i === 2, near = i === 1 || i === 3;
    if (i < ys.length - 1) { L += '<rect x="114" y="' + (y + 19) + '" width="66" height="12" rx="6" fill="#DCE6F7" stroke="#06205C" stroke-width="2"/>'; R += '<rect x="454" y="' + (y + 19) + '" width="66" height="12" rx="6" fill="#DCE6F7" stroke="#06205C" stroke-width="2"/>'; }
    L += use(150, y, 0);
    if (stuck) L += '<rect x="246" y="' + (y - 14) + '" width="22" height="18" rx="4" fill="#06205C"/><path d="M250 ' + (y - 14) + ' v-6 a7 7 0 0 1 14 0 v6" fill="none" stroke="#06205C" stroke-width="3"/>';
    else L += arc(250, y, near ? 20 : 10, near ? '#EF8903' : '#9AA6BF', near ? 5 : 3);
    R += use(490, y, 0) + arc(590, y, 12, '#06205C', 4);
  });
  L += '<text class="x-svgs" x="300" y="44" font-size="16" style="fill:#B35F00" text-anchor="end">Neighbors overwork</text>';
  $id('spineL').innerHTML = L;
  $id('spineR').innerHTML = R;

  // myofascial fibres + puckered sleeve
  let fl = '', fr = '';
  for (let i = 0; i < 6; i++) {
    const y = 100 + i * 22;
    const py = 155 + (y - 155) * .35;
    fl += '<path d="M60 ' + y + ' C 120 ' + y + ', 130 ' + py + ', 170 ' + py + ' S 220 ' + y + ', 280 ' + y + '" fill="none" stroke="#C2705E" stroke-width="3"/>';
    fr += '<path d="M400 ' + y + ' H620" fill="none" stroke="#C2705E" stroke-width="3"/>';
  }
  $id('fibL').innerHTML = fl;
  $id('fibR').innerHTML = fr;
  let d = 'M100 80', x = 100;
  while (x < 240) { x += 14; d += ' Q' + (x - 7) + ' ' + (x > 140 && x < 200 ? 64 : 72) + ' ' + x + ' 80'; }
  d += ' Q296 80 296 155 Q296 230 240 230';
  x = 240; while (x > 100) { x -= 14; d += ' Q' + (x + 7) + ' ' + (x > 140 && x < 200 ? 246 : 238) + ' ' + x + ' 230'; }
  d += ' Q44 230 44 155 Q44 80 100 80Z';
  $id('sleeveL').setAttribute('d', d);
}

