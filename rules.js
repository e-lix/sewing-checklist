// Everything the checklist knows about sewing lives in this file.
// A step: { id, phase, order, title, detail, why, list?, perFabric? }
// perFabric steps lose their tick when the project's fabric is changed,
// perSource steps when the origin of the pattern is changed.

import { sewingOrder } from './sewing.js';

export const PHASES = [
  { id: 'plan', name: 'Plan' },
  { id: 'pattern', name: 'Make the pattern' },
  { id: 'prep', name: 'Prepare the fabric' },
  { id: 'cut', name: 'Cut' },
  { id: 'setup', name: 'Set up the machine' },
  { id: 'sew', name: 'Sew' },
  { id: 'finish', name: 'Finish' },
];

// Where a garment's pattern comes from.
export const SOURCES = [
  { id: 'copy', name: 'Copying a garment', hint: 'You have one that fits and want another' },
  { id: 'own', name: 'My own design', hint: 'You draw the pieces yourself' },
  { id: 'bought', name: 'A ready-made pattern', hint: 'Bought or downloaded, with instructions' },
];

const PINS = 'Pin inside the seam allowance, about every 10 cm, and closer on curves.';

export const FABRICS = [
  {
    id: 'cotton', name: 'Cotton', hint: 'Poplin, quilting cotton, bedsheets',
    needle: 'Universal 80/12', stitch: 'Straight, 2.5 mm', iron: 'Hot, with steam',
    thread: 'All-purpose polyester', edge: 'Zigzag or overlock',
    frays: true,
    wash: ['Wash and dry it the way you will wash the finished thing', 'Same temperature, same drying. Do it before cutting anything.', 'Cotton can shrink around 5%. If it shrinks after sewing, the size you made is gone.'],
    hold: PINS,
    cut: 'Long strokes, with the fabric flat on the table and the lower blade resting on it.',
    press: 'Press the seam flat as sewn, then press it open or to one side.',
  },
  {
    id: 'linen', name: 'Linen', hint: 'Linen and linen blends, wrinkles easily',
    needle: 'Universal 80/12 (90/14 if thick)', stitch: 'Straight, 2.5 to 3 mm', iron: 'Hot, with plenty of steam',
    thread: 'All-purpose polyester', edge: 'Overlock, zigzag or French seams',
    frays: true,
    wash: ['Wash and dry the linen before cutting', 'Use the warmest wash the finished piece will ever get. Take it out slightly damp.', 'Linen shrinks more than most fabrics, sometimes up to 10%.'],
    hold: PINS,
    cut: 'Linen shifts as you cut. Smooth it flat and hold it with weights.',
    press: 'Press with steam after every seam. Linen holds a crease very well.',
    steps: [
      { id: 'linen-edges', phase: 'cut', order: 90, title: 'Finish the raw edges soon after cutting', detail: 'Zigzag or overlock around each piece, unless you are sewing French seams. Do not trim anything off.', why: 'Linen frays while you handle it, and your seam allowance slowly disappears.' },
    ],
  },
  {
    id: 'denim', name: 'Denim or canvas', hint: 'Jeans fabric, duck canvas, heavy twill',
    needle: 'Jeans 100/16 (90/14 if light)', stitch: 'Straight, 3 to 3.5 mm', iron: 'Hot, with steam',
    thread: 'Strong all-purpose, topstitch thread for visible lines', edge: 'Overlock, zigzag or flat-felled seams',
    frays: true, heavy: true,
    wash: ['Wash and dry it before cutting', 'Wash dark denim inside out and by itself, twice if the water runs blue. Do not wash waxed or coated canvas.', 'Denim shrinks and its dye rubs off onto everything you sew it to.'],
    hold: 'Use clips or strong pins. Thick layers bend thin pins.',
    cut: 'Cut one layer at a time if your scissors struggle with two.',
    press: 'Press hard with steam, then flatten bulky seams with something heavy while they cool.',
    steps: [
      { id: 'denim-bulk', phase: 'sew', order: 45, title: 'Thin out the bulky spots before crossing them', detail: 'Trim the inner layers of the seam allowance. Turn the handwheel by hand over the thickest part.', why: 'The machine skips stitches or breaks the needle where many layers meet.' },
    ],
  },
  {
    id: 'jersey', name: 'Jersey', hint: 'T-shirt fabric, stretches when you pull it',
    needle: 'Ballpoint or stretch 75/11 to 80/12', stitch: 'Narrow zigzag, 0.5 wide by 2.5 long', iron: 'Medium, lift and press',
    thread: 'All-purpose polyester, never cotton', edge: 'Not needed, jersey does not fray',
    stretch: true,
    wash: ['Wash and dry the jersey before cutting', 'Same wash the finished piece will get. Dry it flat if you can.', 'Cotton jersey shrinks, mostly in length. Your T-shirt becomes a crop top.'],
    hold: 'Use clips or ballpoint pins. Ordinary pins can make small holes.',
    cut: 'Use a rotary cutter or sharp scissors, and never let fabric hang off the table.',
    press: 'Lower the iron, lift it, move, repeat. Sliding stretches the seam.',
    steps: [
      { id: 'jersey-feed', phase: 'sew', order: 12, title: 'Let the machine pull the fabric', detail: 'Guide it with your hands and do not stretch it. Lower the presser foot pressure if your machine allows it.', why: 'Pulled jersey sews into wavy seams that never lie flat.' },
    ],
  },
  {
    id: 'fleece', name: 'Sweatshirt or fleece', hint: 'Hoodie fabric, polar fleece',
    needle: 'Ballpoint or stretch 90/14', stitch: 'Narrow zigzag, 1 wide by 3 long', iron: 'Medium for cotton, barely warm for polyester',
    thread: 'All-purpose polyester, never cotton', edge: 'Overlock or zigzag to flatten the seam',
    stretch: true, heavy: true, nap: true,
    wash: ['Wash and dry it before cutting', 'Cotton sweatshirt fabric needs it most. Polyester fleece barely shrinks, but washing removes loose fluff.', 'Cotton sweatshirting shrinks in length after the first wash.'],
    hold: 'Use clips. Pins vanish in the thickness.',
    cut: 'Cut in a single layer if the two layers slide on each other.',
    press: 'Test on a scrap first. Polyester fleece melts and goes shiny, so press it with your fingers instead.',
    steps: [
      { id: 'fleece-lint', phase: 'setup', order: 70, title: 'Plan to clean the lint halfway through', detail: 'Keep the machine brush on the table.', why: 'Fleece sheds so much that the bobbin area clogs and starts skipping stitches.' },
    ],
  },
  {
    id: 'satin', name: 'Satin, silk or viscose', hint: 'Slippery, drapes like liquid',
    needle: 'Microtex 60/8 to 70/10', stitch: 'Straight, 2 to 2.5 mm', iron: 'Low to medium, through a cloth',
    thread: 'Fine polyester or silk', edge: 'French seams or a fine overlock',
    frays: true, flimsy: true, slippery: true,
    wash: ['Wash a 10 cm square first, then the whole piece', 'Measure the square before and after. Hand wash cool if it survives. Dry clean only stays dry clean only.', 'Viscose can shrink a lot, and water can mark silk for good.'],
    hold: 'Use very fine pins, only inside the seam allowance.',
    cut: 'Cut in a single layer with tissue paper underneath, pinning through both.',
    press: 'Press from the wrong side through a cotton cloth, and test on a scrap first.',
    steps: [
      { id: 'satin-baste', phase: 'sew', order: 14, title: 'Hand baste the long seams', detail: 'Big, loose stitches just inside the seam line. Pull them out afterwards.', why: 'The two layers slide apart as you sew, and one side ends up longer than the other.' },
      { id: 'satin-start', phase: 'setup', order: 72, title: 'Practise starting a seam on a scrap', detail: 'Hold both thread tails for the first stitches. Start a little in from the edge.', why: 'The machine sucks the corner of thin fabric down into the needle hole.' },
    ],
  },
  {
    id: 'chiffon', name: 'Chiffon or organza', hint: 'See-through and very light',
    needle: 'Microtex 60/8 to 70/10', stitch: 'Straight, 2 mm', iron: 'Low, no steam, through a cloth',
    thread: 'Fine polyester', edge: 'French seams, since the inside shows',
    frays: true, flimsy: true, slippery: true, sheer: true,
    wash: ['Test a small square, then hand wash cool', 'Lay it flat or hang it over a rail to dry.', 'The factory finish washes out and the fabric behaves differently afterwards.'],
    hold: 'Use very fine pins, only inside the seam allowance.',
    cut: 'Sandwich it between two sheets of tissue paper and cut through all of it.',
    press: 'Low heat through a cloth. Test on a scrap first.',
    steps: [
      { id: 'chiffon-french', phase: 'setup', order: 72, title: 'Practise one French seam on scraps', detail: 'Sew wrong sides together, trim to 3 mm, fold right sides together, sew again.', why: 'Ordinary seam allowances show through the fabric and look messy.' },
    ],
  },
  {
    id: 'wool', name: 'Wool', hint: 'Coating, suiting, flannel',
    needle: 'Universal 80/12 to 90/14', stitch: 'Straight, 2.5 to 3 mm', iron: 'Wool setting, steam, through a cloth',
    thread: 'All-purpose polyester or silk', edge: 'Overlock, zigzag or bias binding',
    heavy: true,
    wash: ['Shrink it with steam before cutting', 'Hover a steaming iron just above the whole piece and let it dry flat. A dry cleaner can also do it.', 'Wool shrinks the first time it meets steam, which will be your iron, mid-project.'],
    hold: 'Long pins or clips. Thick coating needs clips.',
    cut: 'Cut in a single layer if it is thick.',
    press: 'Steam through a cloth, then hold the seam flat until it cools. Do not slide the iron.',
  },
  {
    id: 'velvet', name: 'Velvet or corduroy', hint: 'Has a pile you can stroke',
    needle: 'Universal 80/12 to 90/14 (stretch if it stretches)', stitch: 'Straight, 2.5 to 3 mm', iron: 'Steam only, from the back',
    thread: 'All-purpose polyester', edge: 'Overlock or zigzag',
    frays: true, nap: true, heavy: true,
    wash: ['Prewash cotton corduroy, steam velvet from the back', 'Check the label first. Silk and viscose velvet should never be washed.', 'Corduroy shrinks. Washed velvet can lose its pile for good.'],
    hold: 'Fine pins inside the seam allowance. Clips can leave dents in velvet.',
    cut: 'Cut in a single layer with the pile facing down.',
    press: 'Lay it pile down on a towel or a scrap of the same velvet, and use steam with almost no weight.',
    steps: [
      { id: 'velvet-baste', phase: 'sew', order: 14, title: 'Hand baste seams before the machine', detail: 'Then sew in the direction of the pile. A walking foot helps if you have one.', why: 'The two piles push against each other and the top layer creeps forward.' },
    ],
  },
  {
    id: 'poly', name: 'Polyester blend', hint: 'Crepe, lining, most cheap dress fabric',
    needle: 'Universal or Microtex 70/10 to 80/12', stitch: 'Straight, 2.5 mm', iron: 'Low to medium, through a cloth',
    thread: 'All-purpose polyester', edge: 'Overlock or zigzag',
    frays: true, slippery: true,
    wash: ['Wash it once before cutting', 'Normal wash, low heat to dry.', 'It hardly shrinks, but the factory finish can cause skipped stitches.'],
    hold: 'Fine pins inside the seam allowance.',
    cut: 'Hold it with weights. It slides more than cotton.',
    press: 'Test on a scrap first. Too hot and it goes shiny or melts.',
  },
  {
    id: 'leatherette', name: 'Faux leather or coated', hint: 'Vinyl, waterproof or waxed fabric',
    needle: 'Microtex or jeans 90/14', stitch: 'Straight, 3.5 to 4 mm', iron: 'No iron on it',
    thread: 'Strong polyester', edge: 'Not needed, it does not fray',
    heavy: true, noPins: true, noIron: true,
    wash: ['Wipe it clean with a damp cloth', 'Do not machine wash it. Let it dry flat.', 'Dust and grease make it stick under the presser foot.'],
    hold: 'Clips only. Every pin hole is permanent.',
    cut: 'Trace on the back with a pen and cut in a single layer.',
    press: 'Fold seams open with your fingers, then topstitch or glue them down.',
    steps: [
      { id: 'leather-foot', phase: 'setup', order: 72, title: 'Stop the foot from sticking', detail: 'Use a Teflon or roller foot, or put matte tape under your normal foot.', why: 'The surface grips the foot, so stitches bunch up on top of each other.' },
      { id: 'leather-once', phase: 'sew', order: 12, title: 'Clip and check each seam before sewing it', detail: 'You get one try. Tie the threads at the ends instead of sewing back and forth.', why: 'Unpicked stitches leave a visible line of holes, and packed stitches tear.' },
    ],
  },
  {
    id: 'unsure', name: 'Not sure', hint: 'No label, a gift, or from the market',
    needle: 'Start with universal 80/12', stitch: 'Start with straight, 2.5 mm', iron: 'Start low, test on a scrap',
    thread: 'All-purpose polyester', edge: 'Zigzag if it frays',
    frays: true,
    wash: ['Wash a 10 cm square and measure it again', 'If it survives, wash the whole piece the same way.', 'It may shrink, bleed or melt, and you only find out after sewing.'],
    hold: 'Pin a scrap first. If the holes stay, use clips.',
    cut: 'Keep the fabric flat on the table and take your time.',
    press: 'Test the heat on a scrap, then press each seam.',
    steps: [
      { id: 'unsure-test', phase: 'plan', order: 5, title: 'Find out what the fabric does', detail: 'Pull it sideways. If it stretches, choose Jersey here instead. If it slides, choose Satin. If it is thick and stiff, choose Denim.', why: 'You end up guessing the needle, the stitch and the iron heat.' },
    ],
  },
];

export const PROJECTS = [
  {
    id: 'tote', name: 'Tote bag', hint: 'Straight lines, good first project',
    measure: ['Decide the finished size and add seam allowance', 'Write down width, height and strap length in cm, then add 1 cm to every side and more at the top for the hem.'],
    straps: true, canLine: true, sturdy: true,
    steps: [
      { id: 'tote-corners', phase: 'finish', order: 10, title: 'Clip the corners before turning it out', detail: 'Cut diagonally, 2 mm from the stitching.', why: 'Corners stay round and lumpy.' },
    ],
  },
  {
    id: 'cushion', name: 'Cushion cover', hint: 'Envelope back or zip',
    measure: ['Measure the cushion pad itself', 'For a plump cushion, make the cover the same size as the pad or 1 to 2 cm smaller.'],
    steps: [
      { id: 'cushion-back', phase: 'plan', order: 22, title: 'Choose the closure now', detail: 'An envelope back needs two back pieces overlapping by about 10 cm. A zip needs one more seam.', why: 'You cut the wrong number of pieces.' },
      { id: 'cushion-corners', phase: 'finish', order: 10, title: 'Clip the corners before turning it out', detail: 'Cut diagonally, 2 mm from the stitching.', why: 'Corners stay round and lumpy.' },
    ],
  },
  {
    id: 'pouch', name: 'Zip pouch', hint: 'Pencil case, makeup bag',
    measure: ['Measure what goes inside and check the zip length', 'Cut the fabric to match the zip, not the other way round.'],
    zip: true, interfacing: true, canLine: true, sturdy: true,
  },
  {
    id: 'curtains', name: 'Curtains', hint: 'Long straight seams, a lot of fabric',
    measure: ['Measure the rail and the drop, twice', 'Width is usually 1.5 to 2 times the rail. Add the top heading and a deep bottom hem.'],
    canLine: true, hang: true,
    steps: [
      { id: 'curtains-pair', phase: 'cut', order: 12, title: 'Measure each length against the first one', detail: 'Do not fold and guess. Lay the first panel on the next.', why: 'Two curtains of different lengths hang side by side, and everyone sees it.' },
    ],
  },
  {
    id: 'hem', name: 'Hem or repair', hint: 'Shorten trousers, mend a seam',
    measure: ['Try it on with the shoes you will wear', 'Have someone pin the length, or pin one side and check it in a mirror.'],
    small: true,
    steps: [
      { id: 'hem-both', phase: 'plan', order: 24, title: 'Measure both sides separately', detail: 'Mark the new fold line all the way round with chalk.', why: 'Legs and hips are rarely even, so copying one side to the other can look crooked.' },
      { id: 'hem-unpick', phase: 'prep', order: 30, title: 'Unpick the old stitching and press it flat', detail: 'Remove all the loose thread.', why: 'The old crease pulls your new hem out of line.' },
      { id: 'hem-allow', phase: 'cut', order: 10, title: 'Leave 3 to 4 cm below the new fold line', detail: 'Measure again before you cut.', why: 'You can always cut more off. You cannot put it back.' },
    ],
  },
  {
    id: 'elastic', name: 'Elastic trousers or skirt', hint: 'Pyjamas, gathered skirt, shorts',
    garment: true, elastic: true, hang: true,
  },
  {
    id: 'skirt', name: 'Skirt with a zip', hint: 'A-line, pencil or circle skirt',
    garment: true, fitted: true, zip: true, interfacing: true, canLine: true, hang: true, darts: true,
  },
  {
    id: 'tshirt', name: 'T-shirt or sweatshirt', hint: 'Pulls on over the head',
    garment: true, needsStretch: true, sleeves: true, neckline: true,
  },
  {
    id: 'shirt', name: 'Shirt with buttons', hint: 'Collar, cuffs and buttonholes',
    garment: true, fitted: true, buttons: true, interfacing: true, sleeves: true, neckline: true,
  },
  {
    id: 'dress', name: 'Dress', hint: 'With darts, a zip or sleeves',
    garment: true, fitted: true, zip: true, interfacing: true, canLine: true, hang: true, darts: true, neckline: true,
  },
  {
    id: 'trousers', name: 'Fitted trousers or jeans', hint: 'Zip fly and waistband',
    garment: true, fitted: true, zip: true, buttons: true, interfacing: true,
    steps: [
      { id: 'trousers-crotch', phase: 'plan', order: 22, title: 'Compare the crotch length with trousers that fit you', detail: 'Measure from the front waist, between the legs, to the back waist.', why: 'They pinch or sag when you sit, and that is very hard to fix after cutting.' },
    ],
  },
  {
    id: 'jacket', name: 'Jacket or coat', hint: 'Several layers, usually lined',
    garment: true, fitted: true, buttons: true, interfacing: true, sleeves: true, neckline: true, canLine: true,
    steps: [
      { id: 'jacket-layers', phase: 'plan', order: 22, title: 'Measure yourself over the clothes you will wear under it', detail: 'Then compare with the width of your pattern pieces.', why: 'It fits over a T-shirt and will not close over a sweater.' },
    ],
  },
];

export const fabricOf = (p) => FABRICS.find((f) => f.id === p.fabric);
export const projectOf = (p) => PROJECTS.find((m) => m.id === p.make);
export const sourceOf = (p) => (SOURCES.some((s) => s.id === p.source) ? p.source : 'copy');

// A short warning when the fabric and the project fight each other, or null.
export function clash(make, fabric, source = 'copy') {
  const m = PROJECTS.find((x) => x.id === make);
  const f = FABRICS.find((x) => x.id === fabric);
  if (!m || !f || f.id === 'unsure' || m.small) return null;
  if (m.needsStretch && f.noIron) return 'Faux leather does not stretch or breathe, so this will not go over your head comfortably. Jersey is the usual choice.';
  if (m.needsStretch && !f.stretch && source === 'copy') return `If the one you are copying stretches, the same shape in ${f.name.toLowerCase()} may not go over your head. Copy one made of similar fabric, or use jersey.`;
  if (m.needsStretch && !f.stretch && source === 'own') return `${f.name} does not stretch like jersey. Draw a wider neck or an opening, and leave more room around the chest and arms.`;
  if (m.fitted && f.stretch && source === 'copy') return `If the one you are copying does not stretch, the same shape in ${f.name.toLowerCase()} can come out too big and saggy. Copy one that stretches about as much.`;
  if (m.fitted && f.stretch && source === 'own') return `${f.name} stretches, so draw it close to your body measurements. With the usual extra room it can come out too big and saggy.`;
  if (m.needsStretch && !f.stretch) return `T-shirt patterns count on the fabric stretching. In ${f.name.toLowerCase()} it may not go over your head. Use jersey, or find a pattern made for woven fabric.`;
  if (m.fitted && f.stretch) return `Most patterns for this are drawn for fabric that does not stretch. In ${f.name.toLowerCase()} it can come out too big and saggy, so look for a pattern that says "knit".`;
  if (m.elastic && f.noIron) return 'Coated fabric is stiff and will not gather well on elastic.';
  if (m.sturdy && f.flimsy) return `${f.name} is too soft to hold a bag's shape or weight. Line it, or use cotton or canvas.`;
  if (m.id === 'curtains' && f.stretch) return 'Stretchy fabric gets longer as it hangs, so the bottom will not stay straight.';
  if (m.id === 'shirt' && (f.heavy || f.nap)) return `${f.name} is bulky for a collar and cuffs. Choose a light version, or cut the inside pieces from cotton.`;
  return null;
}

function toolList(m, f, o, made) {
  const list = [`Needle: ${f.needle}`, `Thread: ${f.thread}`];
  list.push(f.noPins ? 'Clips' : 'Pins or clips');
  list.push('Fabric scissors, chalk, tape measure, seam ripper');
  list.push(f.noIron ? 'Clips or fabric glue for the seams' : 'Iron and pressing cloth');
  if (made) list.push('Large paper, pencil, long ruler, paper scissors');
  if (m.zip) list.push('Zip and zip foot');
  if (m.buttons) list.push('Buttons and buttonhole foot');
  if (m.elastic) list.push('Elastic and a safety pin');
  if (m.interfacing) list.push(f.noIron || f.id === 'velvet' ? 'Sew-in interfacing' : 'Iron-on interfacing');
  if (o.lined) list.push('Lining fabric');
  return list;
}

export function buildSteps(p) {
  const f = fabricOf(p);
  let m = projectOf(p);
  // A stretchy dress pulls on over the head, so it needs no zip, darts or interfacing.
  if (m.id === 'dress' && f.stretch) m = { ...m, zip: false, darts: false, interfacing: false };
  const o = { print: !!p.print, first: !!p.first, lined: !!p.lined && !!m.canLine };
  const steps = [];
  const add = (phase, order, id, title, detail, why, extra = {}) =>
    steps.push({ phase, order, id, title, detail, why, ...extra });
  const byFabric = { perFabric: true };
  const oneWay = f.nap || o.print;
  const src = m.garment ? sourceOf(p) : null;
  const made = src === 'copy' || src === 'own';
  const bySource = { perSource: true };

  // Plan
  if (src === 'copy') {
    add('plan', 10, 'pick', 'Pick a garment that fits you today', `Put it on and write down what you would change. It should be ${f.stretch ? 'a stretchy fabric, like yours' : 'a fabric with no stretch, like yours'}.`, 'You copy its faults too, and the same shape fits differently in another kind of fabric.', { ...byFabric, ...bySource });
    add('plan', 20, 'size', 'Measure the garment flat, then measure yourself', 'Width at the widest points, times two, and the lengths. The difference is the room you need to move.', 'You have nothing to check your traced pieces against.', bySource);
  } else if (src === 'own') {
    add('plan', 10, 'sketch', 'Draw the front and the back', 'Mark every seam, and mark how you get into it: zip, buttons, elastic or stretch.', 'You finish it and cannot put it on.', bySource);
    const room = f.stretch ? 'In stretchy fabric, stay close to your real measurements.' : m.neckline ? 'Then add room to move, about 5 to 10 cm around the chest.' : 'Then add room to move, about 2 cm around the waist and 5 cm around the hips.';
    add('plan', 20, 'size', 'Measure your body and decide how loose it should be', m.elastic ? 'Waist, hips and lengths. The top must be wide enough to pull over your hips.' : `Take widths and lengths in cm. ${room}`, 'Clothes cut to your exact measurements are too tight to sit or breathe in.', { ...byFabric, ...bySource });
  } else if (m.garment) {
    add('plan', 10, 'read', 'Read the pattern from start to finish once', 'Do it before touching the fabric. If its sewing order is different from the one here, follow the pattern.', 'You discover at step 9 that step 3 mattered.');
    add('plan', 20, 'size', 'Measure your body and pick your size from the chart', 'Bust, waist and hips in cm. Ignore the size you buy in shops.', 'Pattern sizes are not shop sizes. Guessing is the main reason clothes do not fit.');
  } else {
    add('plan', 20, 'measure', m.measure[0], m.measure[1], 'Every piece you cut is wrong by the same amount.');
    if (!m.small) add('plan', 26, 'steps', 'Read the whole Sew stage once', 'Open it further down and picture each seam.', 'You close a seam and then have to unpick it to add something.');
  }
  if (made) add('plan', 26, 'steps', 'Read the whole Sew stage once', src === 'copy' ? 'Open it further down and compare it with the garment you are copying. Add a step for any seam that is missing.' : 'Open it further down and compare it with your drawing. Add a step for any seam that is missing.', 'You close a seam and have to unpick it to add something.', bySource);
  if (!m.small && !made) {
    const more = oneWay ? ' Add extra, because all the pieces must point the same way.' : '';
    add('plan', 30, 'enough', 'Check you have enough fabric', `Count on some shrinkage.${more}`, 'You run out with one piece left, and the shop has sold the rest.', byFabric);
  }
  if (o.first && m.fitted && !made) add('plan', 40, 'toile', 'Sew a quick test version in cheap fabric', 'An old sheet works. Skip the zip and hems, and only check the fit.', 'You find out it does not fit after cutting the good fabric.');
  add('plan', 50, 'tools', 'Put everything on the table', '', 'You start improvising with whatever is nearby, usually the wrong needle.', { ...byFabric, list: toolList(m, f, o, made) });

  // Make the pattern
  if (made) {
    const draw = (order, id, title, detail, why, extra = {}) => add('pattern', order, id, title, detail, why, { ...bySource, ...extra });
    if (src === 'copy') {
      draw(10, 'centre', 'Mark the centre and the grain on the garment', 'Pin or chalk a line down the middle of the front and back. The threads, or the tiny knit columns, run along it.', 'The copy twists around your body, even if every piece is the right size.');
      draw(20, 'trace', 'Trace one piece at a time, from seam to seam', 'Put paper on cardboard and lay the piece flat on top. Push a pin through the seam line every 2 cm, then join the holes. For pieces with two equal halves, trace one half.', 'Drawing around the whole garment loses the curves, and front and back end up the same.');
      if (m.elastic) draw(30, 'gathers', 'Stretch the waist flat and measure the full width', 'Trace the fabric at that width, not the gathered width.', 'It will not go over your hips.');
      if (m.darts) draw(30, 'gathers', 'Measure the fabric hidden in darts and pleats', 'Measure each fold and add that width to the paper piece.', 'The piece comes out flat and too narrow, with no room for your shape.');
    } else {
      draw(10, 'base', 'Start from the shape of something that fits', 'Trace a simple garment you own, then change the length, neck or width on paper.', 'Starting from an empty page means solving the fit and the design at the same time.');
      draw(20, 'draft', 'Draw half the front and half the back, full size', 'Start from the centre line. Each half gets about a quarter of the measurement around your body.', 'It is easy to forget to divide, and the piece comes out twice too big.');
      if (m.darts) draw(30, 'gathers', 'Decide how the waist gets smaller than the hips', 'Use darts, a curved side seam, or both. Draw them on the paper.', 'It fits at the hips and stands away from your waist.');
    }
    if (m.sleeves) draw(40, 'armhole', 'Do the sleeve and the armhole with extra care', `The front armhole curves in more than the back. Measure both curves: the top of the sleeve should be ${f.stretch ? 'about the same length as the armhole' : 'the same length or up to 3 cm longer'}.`, 'The sleeve does not fit the hole, or pulls when you move your arm.', byFabric);
    if (m.id === 'trousers' || m.id === 'elastic') draw(42, 'legs', 'Make separate front and back pieces', 'For trousers and shorts, the back needs a longer, deeper crotch curve. A gathered skirt can use the same piece twice.', 'Trousers pull down at the back when you sit.');
    draw(50, 'match-edges', 'Check that edges that meet are the same length', 'Lay the paper pieces side by side and measure along the stitching line: sides, shoulders, inside legs.', 'One side is longer, and you only notice at the end of the seam.');
    draw(60, 'small-pieces', 'List the pieces you cannot see from outside', 'Waistband, neckband, facings, pockets, cuffs. Draw the ones you need.', 'You run out of fabric before you remember the waistband.');
    draw(70, 'add-allowance', 'Add seam allowance and hem to every piece', '1 cm on necks and tight curves, 1.5 cm on straight seams, 3 to 4 cm at the hem. None on a fold.', 'It comes out several cm too small. This is a classic mistake when you make your own pattern.');
    const part = m.neckline ? 'chest' : 'hips';
    draw(75, 'full-width', 'Add up the full width before you cut', `Measure the ${part} on the paper, between the stitching lines. Count a half piece twice. Front plus back should equal your ${part}${f.stretch ? ', a little less or a little more depending on how tight you want it' : ' plus the room you need to move'}.`, 'You use half a pattern as if it were the whole one, and get half a garment.', byFabric);
    draw(80, 'labels', 'Write on every piece', 'HALF or FULL in big letters, name, front or back, how many to cut, where the fold is, an arrow for the grain, and small marks where pieces meet.', 'An hour later, the paper pieces all look the same.');
    draw(90, 'toile', 'Sew a quick test in cheap fabric', f.stretch ? 'An old T-shirt works, if it stretches about as much. Skip the hems.' : 'An old sheet works. Skip the zip, buttons and hems.', 'Your first version is the test, and you do it in the good fabric.', byFabric);
    draw(95, 'fix-paper', 'Copy the corrections onto the paper', 'Change both edges that meet, then write the date on it.', 'You fix the test, then cut the same mistake again.');
    draw(97, 'enough', 'Lay out the paper pieces and measure the fabric you need', `Use the real width of your fabric, and add about 10% for shrinkage.${oneWay ? ' All the pieces must point the same way, which takes more.' : ''}`, 'You run out with one piece left, and the shop has sold the rest.', byFabric);
  }

  // Prepare the fabric
  if (!m.small) {
    if (f.frays) add('prep', 10, 'ends', 'Zigzag the two cut ends', 'Just a quick line, so the fabric survives the wash.', 'The ends unravel into a knot and you lose several cm.', byFabric);
    add('prep', 20, 'wash', f.wash[0], f.wash[1], f.wash[2], byFabric);
    if (o.lined) add('prep', 25, 'wash-lining', 'Wash the lining too', 'Follow the care for the lining fabric.', 'If only the lining shrinks, it pulls the outside out of shape.');
    if (f.noIron) add('prep', 30, 'flat', 'Roll it or lay it flat to remove creases', 'Leave it overnight. Do not iron it.', 'Folds stay visible in the finished piece, and an iron melts the surface.', byFabric);
    else add('prep', 30, 'iron', 'Iron the whole piece flat', `${f.iron}. Test a corner first.`, 'Every wrinkle under the scissors makes a piece the wrong size.', byFabric);
    if (f.stretch) add('prep', 40, 'rest', 'Let the fabric lie flat for a few hours', 'Overnight is better. Nothing should hang off the table.', 'Fabric from a roll is stretched. It relaxes after you cut it, and the pieces shrink.', byFabric);
    else if (!f.noIron) add('prep', 40, 'grain', 'Straighten the grain', 'Fold it with the two factory edges together. If the fold ripples, slide one layer sideways until it hangs flat.', 'The finished piece twists around your body or hangs crooked.', byFabric);
    add('prep', 50, 'side', 'Mark the back of the fabric', 'Small chalk crosses or bits of tape. Look for stains and holes at the same time.', 'You cut two left sleeves, or put a stain in the middle of the front.');
    if (src === 'bought') add('prep', 60, 'paper', 'Cut out your size and flatten the paper pattern', 'Use a dry, cool iron on the paper.', 'Creased paper changes the shape of each piece.');
  } else {
    add('prep', 40, 'iron', f.noIron ? 'Lay the area completely flat' : 'Press the area flat', f.noIron ? 'Do not iron it. Use weights.' : `${f.iron}. Test a hidden spot first.`, 'You cannot measure an even hem on wrinkled fabric.', byFabric);
  }

  // Cut
  if (!m.small) {
    add('cut', 10, 'layout', 'Lay out every piece before cutting any', 'Include the small ones: pockets, facings, straps.', 'The last piece does not fit on what is left.');
    if (m.garment) add('cut', 20, 'grainline', 'Measure both ends of each grainline arrow', 'The distance to the factory edge must be the same at both ends.', 'Trouser legs twist and skirts swing to one side.');
    else add('cut', 20, 'square', 'Draw the pieces with a ruler along the grain', 'Use the factory edge as your straight line, and check that the corners are square.', 'Rectangles that are not square make a crooked result.');
    if (oneWay) add('cut', 25, 'direction', 'Point every piece the same way', f.nap ? 'Stroke the fabric and mark which way feels smooth.' : 'Mark the top of the print with chalk.', f.nap ? 'Pieces look like two different colours when the pile runs in opposite directions.' : 'Half your flowers grow upside down.', byFabric);
    if (o.print) add('cut', 27, 'match', 'Match the lines where seams meet', 'Match them at the stitching line, not at the cut edge. Cut one layer at a time.', 'Broken stripes at the side seam are the first thing you see.');
    if (m.garment) add('cut', 30, 'count', 'Check "cut 2" and "cut on fold" on every piece', made ? 'If the paper says HALF, put its centre line exactly on the fold of the fabric, and never cut along that fold.' : 'Tick them off on the pattern as you go.', 'You cut along the fold and get two halves instead of one front.');
    add('cut', 40, 'hold', f.noPins ? 'Clip or weigh the pieces down' : 'Hold the pieces in place', f.hold, 'The layers slide, so the two sides do not match.', byFabric);
    add('cut', 50, 'cut', 'Cut slowly, without lifting the fabric', f.cut, 'Lifted fabric gives jagged edges and wrong sizes.', byFabric);
    if (m.garment) add('cut', 60, 'marks', 'Copy every notch, dart and dot onto the fabric', 'Do it before you take the paper off.', 'You cannot tell the front from the back, or where the sleeve goes.');
    if (o.lined) add('cut', 65, 'cut-lining', 'Cut the lining', 'Check whether it uses the same pieces or its own.', 'You stop in the middle of sewing to go back and cut.');
    if (m.interfacing) {
      if (f.noIron || f.id === 'velvet') add('cut', 70, 'interfacing', 'Baste the sew-in interfacing to the back', 'Stay inside the seam allowance. Do not use the iron-on kind.', 'Hot glue ruins this fabric.', byFabric);
      else add('cut', 70, 'interfacing', 'Test the interfacing on a scrap, then fuse it', 'Press without sliding, about 10 seconds per spot, and let it cool flat.', 'Collars, waistbands and zip areas go limp, or bubble after the first wash.', byFabric);
    }
  } else {
    add('cut', 20, 'hold', 'Fold on the line and hold it', f.hold, 'The hem drifts and the stitching ends up uneven.', byFabric);
  }

  // Set up the machine
  add('setup', 10, 'needle', 'Put in a new needle', `${f.needle}. Flat side the way your machine manual shows, pushed all the way up.`, 'A blunt or wrong needle causes skipped stitches, snags and most "broken machine" moments.', byFabric);
  if (!m.small) add('setup', 20, 'clean', 'Brush the lint out from under the needle plate', 'Turn the machine off first.', 'Lint jams the bobbin and ruins the tension.');
  add('setup', 30, 'bobbin', m.small ? 'Wind a bobbin in a matching colour' : 'Wind a full bobbin with the same thread', f.thread, 'The bobbin runs out in the middle of a seam, or pulls unevenly against a different thread.', byFabric);
  add('setup', 40, 'thread', 'Rethread the top with the presser foot up', 'Lower the foot only when you have finished.', 'With the foot down, the thread misses the tension discs and makes a nest underneath.');
  if (!f.noIron) add('setup', 50, 'iron-ready', 'Set up the iron next to you', f.iron, 'If the iron is far away, you will not press, and the seams will look homemade.', byFabric);
  if (!m.small) add('setup', 60, 'allowance', 'Mark the seam allowance on the machine', src === 'bought' ? 'It is written on the pattern, often 1.5 cm or 1 cm. Put tape on the machine at that distance.' : made ? 'Use the same distance you drew on the paper, and put tape on the machine there.' : 'Put tape on the machine at the distance you added when cutting.', 'Being 5 mm off on four seams changes the size by 4 cm.');
  add('setup', 80, 'test', 'Sew a test seam on two layers of scrap', `${f.stitch}. Look at both sides${f.stretch ? ', then stretch it hard. It should not snap' : ''}.`, 'Your real fabric becomes the test.', byFabric);

  // Sew
  sewingOrder(m, f, o).forEach(([id, title, detail, why], i) => add('sew', (i + 1) * 10, id, title, detail, why, byFabric));

  // Finish
  if (m.hang) add('finish', 5, 'hang', 'Let it hang for a day before hemming', m.garment ? 'Clip it to a hanger by the waist.' : 'Hang it on the real rail.', 'The fabric drops unevenly, and the hem is crooked a week later.');
  if (m.garment) add('finish', 20, 'hem', 'Try it on and mark the hem all the way round', 'Wear the shoes you will wear with it, and stand straight.', 'A hem that is even on the table is often not even on your body.');
  if (m.garment || m.id === 'curtains') {
    if (!f.noIron) add('finish', 25, 'hem-press', 'Press the hem before you stitch it', f.stretch ? 'Fold it once, press it, and hold it with clips or iron-on hem tape.' : f.flimsy ? 'Fold 5 mm, press, then fold 5 mm again and press. A narrow hem hangs best in thin fabric.' : 'Fold 1 cm, press, then fold again to your hem line and press. Pin it.', 'The hem twists and shows ripples.', byFabric);
    const how = f.stretch ? 'Use a twin needle or a narrow zigzag, so it can stretch.' : f.noIron ? 'Fold it once, clip it, and sew 1 cm from the edge with long stitches.' : 'Sew close to the inside fold.';
    add('finish', 30, 'hem-sew', 'Sew the hem', `${how}${m.garment ? ' Start at a side seam, where it shows least.' : ''}`, 'The hem drops, or the stitches snap the first time you put it on.', byFabric);
  }
  if (m.buttons) {
    add('finish', 40, 'buttonhole-test', 'Make a practice buttonhole on a scrap', 'Use the same number of layers and interfacing, and push the real button through.', 'You find out it is too small on the real thing, right on the front.', byFabric);
    add('finish', 42, 'buttonholes', 'Sew the buttonholes, then the buttons', m.id === 'trousers' ? 'Close the zip, mark where the waistband overlaps, then sew the button there.' : 'Place one at the widest part of your chest first and space the others from it. Mark the buttons through the finished holes.', 'The front gapes, or one side hangs lower.');
  } else if (m.id === 'skirt') add('finish', 40, 'closure', 'Add a hook or a button to the waistband', 'Close the zip first and mark where the ends overlap.', 'The zip slides down on its own.');
  add('finish', 60, 'threads', 'Cut every loose thread', 'Inside as well.', 'One gets caught, and the seam unravels.');
  if (f.noIron) add('finish', 70, 'last', 'Check every seam from the outside', 'Look for skipped stitches and wipe off marks.', 'It fails the first time you use it.', byFabric);
  else add('finish', 70, 'last', 'Press the whole thing one last time', f.press, 'All that work still looks unfinished.', byFabric);

  for (const s of f.steps || []) if (s.phase !== 'sew' && (!m.small || s.phase !== 'cut')) steps.push({ ...s, perFabric: true });
  for (const s of m.steps || []) steps.push({ ...s });
  for (const s of p.own || []) steps.push({ id: s.id, phase: s.phase, order: 1000, title: s.text, detail: '', why: '', own: true });

  const rank = Object.fromEntries(PHASES.map((x, i) => [x.id, i]));
  return steps
    .map((s) => ({ ...s, key: `${s.id}${s.perSource ? `~${src}` : ''}${s.perFabric ? `@${f.id}` : ''}` }))
    .sort((a, b) => rank[a.phase] - rank[b.phase] || a.order - b.order);
}
