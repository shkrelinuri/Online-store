import { useId } from 'react'

// Every piece is drawn here instead of photographed, so it can take any colour the owner chooses.
// A shape is written as its right half and mirrored. A point is [x, y], a curve is [x1, y1, x2, y2, x, y].

const put = (points) => points.map((point, index) => `${index ? (point.length === 6 ? 'C' : 'L') : 'M'}${point.join(' ')}`).join('')
const flip = (values) => values.map((value, index) => (index % 2 ? value : 400 - value))
/** The right half from the middle line at the top to the middle line at the bottom, and back up the left. */
function whole(points) {
  const back = []
  for (let index = points.length - 1; index > 0; index -= 1) {
    const [curve, to] = [points[index], points[index - 1].slice(-2)]
    back.push(flip(curve.length === 6 ? [curve[2], curve[3], curve[0], curve[1], ...to] : to))
  }
  return `${put(points)}${back.map((point) => (point.length === 6 ? 'C' : 'L') + point.join(' ')).join('')}Z`
}

const parse = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
const mix = (hex, other, amount) => `rgb(${parse(hex).map((value, index) => Math.round(value + (other[index] - value) * amount)).join(' ')})`
export const isDark = (hex) => { const [r, g, b] = parse(hex); return (r * 0.299 + g * 0.587 + b * 0.114) / 255 < 0.36 }

/** Drawing tools for one colour. */
function tools(hex, id) {
  const dark = isDark(hex)
  const line = dark ? mix(hex, [255, 255, 255], 0.3) : mix(hex, [20, 16, 40], 0.42)
  const deep = mix(hex, [12, 10, 30], dark ? 0.45 : 0.3)
  const both = (node) => <>{node}<g transform="matrix(-1 0 0 1 400 0)">{node}</g></>
  const cloth = (d, { fill = hex, shade = `url(#${id}-round)`, weave } = {}) => (
    <>
      <path d={d} fill={fill} stroke={line} strokeWidth="2.2" strokeLinejoin="round" />
      {weave && <path d={d} fill={`url(#${id}-${weave})`} />}
      {shade && <path d={d} fill={shade} />}
    </>
  )
  const seam = (d) => <path d={d} fill="none" stroke={line} strokeWidth="1.8" strokeLinecap="round" />
  const stitch = (d) => <path d={d} fill="none" stroke={line} strokeWidth="1.4" strokeDasharray="4 3.4" opacity=".75" />
  // Three strokes on top of each other make a soft edge without a slow blur filter.
  const fold = (d, width = 7) => <g fill="none" stroke={dark ? '#05040f' : deep} strokeLinecap="round" opacity={dark ? 0.14 : 0.08}>{[1.7, 1.1, 0.5].map((part) => <path key={part} d={d} strokeWidth={width * part} />)}</g>
  const button = (x, y, r = 5) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r={r} fill={deep} stroke={line} strokeWidth="1.2" /><path d={`M${x - r * 0.35} ${y}h${r * 0.7}`} stroke={line} strokeWidth="1.2" /></g>
  return { dark, line, deep, both, cloth, seam, stitch, fold, button, side: 'url(#' + id + '-side)' }
}

// Shared pieces of tops: a sleeve from shoulder to cuff, and the inside of the back of the neck.
const sleeve = (out, cuff, width = 44) => put([[306, 98], [334, 108, 350, 140, 360, 190], [372, 250, out - 8, 320, out, cuff], [out - width, cuff + 9], [out - width - 8, 330, 322, 262, 292, 200]])
const cuffLine = (out, cuff, width, up) => `M${out - 2 - up * 0.13} ${cuff - up}L${out - width - 1} ${cuff + 9 - up}`
const neckBack = (deep, y = 84, low = 104) => <path d={`M158 ${y}C170 ${y - 10} 230 ${y - 10} 242 ${y}C236 ${low} 164 ${low} 158 ${y}Z`} fill={deep} />

const SHAPES = {
  shirt: (t) => (
    <>
      {neckBack(t.deep, 80, 142)}
      {t.both(<>{t.cloth(sleeve(382, 356, 40), { shade: t.side })}{t.seam(cuffLine(382, 356, 40, 30))}{t.button(352, 350, 3)}{t.fold('M340 190C352 230 354 270 352 310')}</>)}
      {t.cloth(whole([[200, 128], [236, 82], [262, 88, 288, 92, 306, 98], [304, 130, 306, 160, 314, 194], [316, 270, 316, 330, 314, 384], [300, 420, 250, 424, 200, 424]]))}
      {t.both(<>{t.seam('M306 98C304 130 306 160 314 194')}{t.fold('M296 210C286 270 290 320 296 372', 9)}{t.fold('M232 150C240 200 236 260 242 330', 6)}</>)}
      {t.seam('M190 134V423M210 134V423')}
      {[160, 206, 252, 298, 344, 390].map((y) => t.button(200, y, 3.6))}
      {t.cloth('M236 186H284V232L260 244L236 232Z', { shade: null })}{t.stitch('M238 194H282')}
      {t.both(t.cloth('M238 80C246 84 250 92 250 100L236 142L200 128C214 118 230 100 238 80Z', { shade: null }))}
      {t.stitch('M94 380C110 412 152 418 200 418C248 418 290 412 306 380')}
    </>
  ),
  overshirt: (t) => (
    <>
      {neckBack(t.deep, 78, 142)}
      {t.both(<>{t.cloth(put([[310, 96], [344, 108, 360, 144, 370, 196], [382, 250, 384, 310, 388, 352], [340, 362], [336, 322, 322, 262, 292, 210]]), { shade: t.side, weave: 'twill' })}{t.seam('M385 322L340 332')}{t.stitch('M386 328L340 338')}{t.button(352, 344, 4)}{t.fold('M346 194C358 236 360 270 358 306', 9)}</>)}
      {t.cloth(whole([[200, 126], [240, 80], [268, 86, 292, 90, 310, 96], [308, 130, 308, 164, 316, 200], [318, 270, 318, 340, 316, 400], [200, 402]]), { weave: 'twill' })}
      {t.both(<>{t.seam('M310 96C308 130 308 164 316 200')}{t.stitch('M304 98C302 132 302 164 309 200')}{t.fold('M302 280C294 320 298 350 302 380', 9)}</>)}
      {t.seam('M186 130V402M214 130V402')}{t.stitch('M190 130V400M210 130V400')}
      {[158, 214, 270, 326, 380].map((y) => t.button(200, y, 5))}
      {t.both(<>{t.cloth('M230 176H294V254L282 264H242L230 254Z', { shade: null, weave: 'twill' })}{t.cloth('M227 172H297V192L262 206L227 192Z', { shade: null })}{t.stitch('M230 188L262 201L294 188')}{t.button(262, 193, 4)}</>)}
      {t.both(<>{t.cloth('M242 76C252 82 258 92 258 104L240 148L200 126C218 116 234 98 242 76Z', { shade: null })}{t.stitch('M252 104L238 141L208 124')}</>)}
      {t.stitch('M85 393H315')}
    </>
  ),
  cardigan: (t) => (
    <>
      {neckBack(t.deep, 82, 108)}
      {t.both(<>{t.cloth(put([[300, 98], [336, 110, 356, 150, 366, 200], [376, 250, 382, 310, 380, 362], [338, 366], [332, 326, 316, 262, 286, 214]]), { shade: t.side, weave: 'rib' })}{t.seam('M381 330L336 334')}{t.fold('M340 200C352 240 354 270 352 316', 9)}</>)}
      <path d="M166 90L200 246L234 90Z" fill={t.deep} />
      {t.both(<>{t.cloth(put([[200, 262], [234, 82], [258, 88, 282, 92, 300, 98], [298, 130, 300, 164, 308, 206], [312, 270, 312, 330, 308, 402], [200, 402]]), { weave: 'rib', shade: t.side })}{t.seam('M300 98C298 130 300 164 308 206')}{t.seam('M200 370H309')}{t.fold('M290 220C280 270 286 320 290 360', 9)}</>)}
      {t.both(t.cloth(put([[200, 246], [226, 82], [234, 78, 240, 80, 244, 84], [220, 262], [220, 402], [200, 402]]), { shade: null, weave: 'rib' }))}
      {[272, 306, 340, 384].map((y) => t.button(208, y, 6))}
    </>
  ),
  blazer: (t) => (
    <>
      <path d="M160 86L200 250L240 86C226 76 174 76 160 86Z" fill={t.deep} />
      {t.both(<>{t.cloth(put([[308, 96], [340, 106, 356, 142, 366, 194], [376, 250, 380, 320, 382, 380], [340, 388], [334, 330, 318, 262, 290, 206]]), { shade: t.side })}{[352, 363, 374].map((y) => t.button(350, y, 3))}{t.fold('M342 190C354 240 356 290 354 336', 9)}</>)}
      {t.cloth(put([[200, 262], [240, 80], [266, 86, 290, 90, 308, 96], [306, 130, 306, 160, 314, 196], [304, 260, 306, 300, 320, 420], [290, 432, 230, 430, 200, 400]]), { shade: t.side })}
      <g transform="matrix(-1 0 0 1 400 0)">{t.cloth(put([[188, 262], [240, 80], [266, 86, 290, 90, 308, 96], [306, 130, 306, 160, 314, 196], [304, 260, 306, 300, 320, 420], [290, 432, 240, 432, 194, 412], [184, 380, 186, 320, 188, 262]]), { shade: t.side })}</g>
      {t.both(<>{t.seam('M308 96C306 130 306 160 314 196')}{t.fold('M286 216C274 262 278 300 284 330', 8)}{t.seam('M262 236C258 290 262 330 268 344')}{t.cloth('M244 336L306 330L308 348L246 354Z', { shade: null })}</>)}
      {t.seam('M116 194L152 188')}
      {t.both(<>{t.cloth('M240 78C250 84 256 94 258 106L284 134L262 148L272 166L200 262L206 236L232 120Z', { shade: null })}{t.seam('M262 148L236 122')}</>)}
      {t.button(206, 284, 7)}{t.button(207, 334, 7)}
    </>
  ),
  // Drawn wide and squeezed, so it reads as a long coat next to the others.
  coat: (t) => (
    <g transform="translate(34 0) scale(.83 1)">
      <path d="M156 82L200 222L244 82C226 70 174 70 156 82Z" fill={t.deep} />
      {t.both(<>{t.cloth(put([[310, 92], [344, 104, 360, 140, 370, 190], [380, 250, 384, 310, 386, 368], [338, 376], [334, 320, 320, 256, 292, 204]]), { shade: t.side, weave: 'twill' })}{t.seam('M384 330L337 338')}{t.button(350, 354, 5)}{t.fold('M344 190C358 240 360 280 358 316', 10)}</>)}
      {t.cloth(put([[200, 210], [242, 76], [270, 82, 294, 86, 310, 92], [308, 128, 308, 160, 316, 194], [308, 270, 320, 370, 334, 456], [290, 468, 240, 468, 200, 466]]), { shade: t.side, weave: 'twill' })}
      <g transform="matrix(-1 0 0 1 400 0)">{t.cloth(put([[148, 226], [242, 76], [270, 82, 294, 86, 310, 92], [308, 128, 308, 160, 316, 194], [308, 270, 320, 370, 334, 456], [290, 468, 220, 468, 150, 466]]), { shade: t.side, weave: 'twill' })}</g>
      {t.both(<>{t.seam('M310 92C308 128 308 160 316 194')}{t.fold('M298 240C296 320 304 390 312 440', 10)}{t.cloth('M272 316L308 308L312 326L276 334Z', { shade: null })}</>)}
      {t.fold('M160 330C156 380 150 420 146 452', 8)}
      {t.both(<>{t.cloth('M242 72C254 80 262 92 264 104L300 128L272 146L280 162L200 214L204 190L234 118Z', { shade: null, weave: 'twill' })}{t.seam('M272 146L240 116')}</>)}
      {[232, 282, 332].map((y) => <g key={y}>{t.button(166, y, 8)}{t.button(232, y, 8)}</g>)}
    </g>
  ),
  tank: (t) => (
    <>
      <path d="M150 84C152 118 176 136 200 136S248 118 250 84L262 90L250 178H150L138 90Z" fill={t.deep} />
      {t.cloth(whole([[200, 168], [228, 168, 246, 136, 248, 82], [272, 86], [272, 140, 282, 176, 306, 196], [300, 250, 304, 320, 308, 396], [270, 406, 230, 406, 200, 406]]))}
      {t.both(<>{t.stitch('M242 84C240 130 224 161 200 161')}{t.stitch('M266 90C266 144 276 184 300 204')}{t.fold('M288 226C274 280 278 330 286 380', 9)}{t.fold('M236 200C246 260 240 310 246 370', 6)}</>)}
      {t.stitch('M92 389C130 399 166 399 200 399C234 399 270 399 308 389')}
    </>
  ),
  dress: (t) => (
    <>
      {t.both(<path d="M244 128C246 104 240 84 228 66" fill="none" stroke={t.dark ? t.line : t.deep} strokeWidth="3.4" />)}
      <path d="M150 134C176 158 224 158 250 134L250 170H150Z" fill={t.deep} />
      {t.cloth(whole([[200, 172], [216, 168, 232, 150, 244, 126], [258, 146, 270, 166, 280, 176], [270, 220, 270, 244, 278, 284], [290, 340, 302, 400, 308, 450], [276, 470, 236, 472, 200, 470]]))}
      {t.both(<>{t.fold('M252 190C246 240 256 300 270 440', 11)}{t.fold('M214 200C216 280 224 360 236 456', 8)}{t.fold('M274 300C284 350 290 400 294 440', 6)}{t.seam('M244 126C234 150 218 166 200 172')}</>)}
      <path d="M172 210C164 290 158 360 150 446" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity={t.dark ? 0.09 : 0.24} />
      {t.stitch('M95 441C126 460 164 462 200 461C236 462 274 460 305 441')}
    </>
  ),
  trousers: (t) => (
    <>
      <path d="M134 74C160 66 240 66 266 74L262 96H138Z" fill={t.deep} />
      {t.both(<>{t.cloth(put([[200, 82], [226, 82, 250, 80, 268, 74], [280, 120, 296, 180, 300, 240], [306, 320, 310, 400, 312, 456], [280, 464, 240, 464, 214, 458], [212, 380, 208, 290, 200, 214]]), { shade: t.side })}{t.seam('M200 106C226 106 252 104 273 98')}{t.seam('M266 101C262 128 270 148 287 162')}{t.fold('M238 108C246 180 256 320 262 452', 5)}{t.seam('M236 108C240 130 242 150 243 172')}{t.seam('M254 106C257 124 259 140 260 154')}{t.fold('M222 230C222 300 226 380 232 448', 10)}{t.fold('M290 220C292 300 296 380 298 444', 7)}</>)}
      {t.seam('M200 82V214')}{t.seam('M200 106C208 140 208 172 200 196')}{t.button(192, 95, 4.5)}
      {t.both(t.seam('M240 80V107M246 80V107'))}
    </>
  ),
  skirt: (t) => (
    <>
      <path d="M142 84C166 76 234 76 258 84L256 104H144Z" fill={t.deep} />
      {t.cloth(whole([[200, 118], [226, 118, 250, 114, 264, 110], [286, 200, 310, 320, 330, 420], [290, 440, 240, 444, 200, 444]]))}
      {t.both([0, 1, 2, 3, 4].map((step) => {
        const [top, low] = [208 + step * 13, 214 + step * 27]
        return <g key={step}>{t.seam(`M${top} ${118 - step * 1.4}C${top + (low - top) * 0.35} 220 ${top + (low - top) * 0.7} 330 ${low} ${443 - step * step * 1.2}`)}{step < 4 && t.fold(`M${top + 4} 134C${top + 4 + (low - top) * 0.35} 230 ${low - 2} 340 ${low + 7} ${432 - step * step * 1.2}`, 8)}</g>
      }))}
      {t.cloth(whole([[200, 92], [226, 92, 246, 88, 258, 84], [265, 111], [250, 115, 226, 120, 200, 120]]), { shade: null })}
    </>
  ),
  tote: (t) => (
    <>
      <path d="M150 196C148 110 164 66 200 66S252 110 250 196" fill="none" stroke={t.deep} strokeWidth="13" />
      {t.cloth(whole([[200, 184], [308, 184], [316, 260, 322, 340, 324, 420], [322, 436, 314, 440, 300, 440], [200, 440]]))}
      <path d="M140 226C138 132 156 88 200 88S262 132 260 226" fill="none" stroke={t.line} strokeWidth="16.6" />
      <path d="M140 226C138 132 156 88 200 88S262 132 260 226" fill="none" stroke={t.dark ? t.deep : t.tone} strokeWidth="12.6" />
      {t.both(<>{t.cloth('M250 204H271V254L260 264L250 254Z', { shade: null })}{t.stitch('M254 209H267V251L260 258L254 251Z')}{t.fold('M296 230C300 300 302 350 304 410', 9)}</>)}
      {t.stitch('M93 194H307')}{t.stitch('M88 428H312')}
      <path d="M118 300C150 320 180 316 214 306" fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" opacity={t.dark ? 0.06 : 0.13} />
    </>
  ),
  scarf: (t) => (
    <>
      {t.cloth('M214 210C232 270 240 340 238 432L170 440C172 360 168 290 160 226Z', { weave: 'rib', shade: t.side })}
      {t.cloth('M176 214C166 270 150 330 132 398L70 384C94 320 112 270 122 206Z', { weave: 'rib' })}
      {t.fold('M150 230C140 290 124 340 104 386', 8)}{t.fold('M196 240C206 300 208 370 206 430', 9)}
      {t.cloth('M200 84C270 84 318 118 312 160C306 204 252 232 196 232S88 206 86 162C84 118 130 84 200 84ZM200 122C158 122 136 134 136 148S160 176 200 176S264 162 264 148S242 122 200 122Z', { weave: 'rib' })}
      <path d="M136 148C136 134 158 122 200 122S264 134 264 148C250 138 226 134 200 134S150 138 136 148Z" fill={t.deep} />
      {t.fold('M104 178C130 206 170 216 210 214', 9)}{t.fold('M296 170C280 196 250 208 220 212', 9)}{t.fold('M120 120C146 102 180 98 210 98', 7)}
      {t.seam('M94 188C130 214 172 214 214 196C262 178 292 160 306 134')}
      {Array.from({ length: 9 }, (_, index) => <g key={index}>{t.seam(`M${73 + index * 7.2} ${385 + index * 1.7}l-5 22`)}{t.seam(`M${172 + index * 8} ${440 - index}l1 23`)}</g>)}
    </>
  ),
  beanie: (t) => (
    <>
      {t.cloth(whole([[200, 128], [272, 128, 312, 190, 314, 282], [314, 320], [200, 320]]), { weave: 'wide' })}
      {t.both(<>{t.fold('M232 142C262 180 272 230 274 290', 9)}{t.fold('M206 136C214 190 216 240 216 290', 6)}</>)}
      {t.cloth(whole([[200, 296], [250, 296, 290, 290, 318, 280], [328, 310, 328, 348, 322, 376], [290, 390, 246, 394, 200, 394]]), { weave: 'wide' })}
      {t.cloth('M270 330H306V360H270Z', { fill: t.dark ? '#e9e4da' : '#2a2540', shade: null })}
      <path d="M279 353V338L297 353V338" fill="none" stroke={t.dark ? '#2a2540' : '#e9e4da'} strokeWidth="2.6" />
    </>
  ),
}
/** Where the hook of the hanger goes. Bags, scarves and hats have none. */
const HANGS = { shirt: 'neck', overshirt: 'neck', cardigan: 'neck', blazer: 'neck', coat: 'neck', tank: 'neck', dress: 'neck', trousers: 'clip', skirt: 'clip' }

export function Garment({ shape, color, hanger = false, title }) {
  const id = useId().replace(/[^a-z0-9]/gi, '')
  const t = tools(color, id)
  t.tone = mix(color, [12, 10, 30], 0.12)
  const weave = t.dark ? '#fff' : '#120a28'
  return (
    <svg className="garment" viewBox={hanger ? '0 -40 400 520' : '0 48 400 436'} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <linearGradient id={`${id}-round`}><stop offset="0" stopColor="#0c0a1e" stopOpacity=".2" /><stop offset=".22" stopColor="#0c0a1e" stopOpacity="0" /><stop offset=".45" stopColor="#fff" stopOpacity=".07" /><stop offset=".74" stopColor="#0c0a1e" stopOpacity="0" /><stop offset="1" stopColor="#0c0a1e" stopOpacity=".24" /></linearGradient>
        <linearGradient id={`${id}-side`}><stop offset="0" stopColor="#fff" stopOpacity=".05" /><stop offset=".5" stopColor="#0c0a1e" stopOpacity=".03" /><stop offset="1" stopColor="#0c0a1e" stopOpacity=".24" /></linearGradient>
        <pattern id={`${id}-rib`} width="7" height="8" patternUnits="userSpaceOnUse"><path d="M1.5 0V8" stroke={weave} strokeWidth="1.6" opacity=".13" /></pattern>
        <pattern id={`${id}-wide`} width="11" height="8" patternUnits="userSpaceOnUse"><path d="M2 0V8" stroke={weave} strokeWidth="3" opacity=".15" /></pattern>
        <pattern id={`${id}-twill`} width="6" height="6" patternUnits="userSpaceOnUse"><path d="M-1 7L7 -1M-1 1L1 -1M5 7L7 5" stroke={weave} strokeWidth="1" opacity=".1" /></pattern>
      </defs>
      {hanger && HANGS[shape] && (
        <g className="hanger" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M200 40V18C200 8 214 8 214 -4C214 -16 196 -18 190 -8" />
          {HANGS[shape] === 'neck' ? <path d="M200 40L128 96M200 40L272 96" /> : <path d="M200 40V60M140 60H260M150 60V88M250 60V88" />}
        </g>
      )}
      {hanger && !HANGS[shape] && <path className="hanger" d="M200 90V18C200 8 214 8 214 -4C214 -16 196 -18 190 -8" fill="none" strokeLinecap="round" />}
      {SHAPES[shape]?.(t)}
    </svg>
  )
}
