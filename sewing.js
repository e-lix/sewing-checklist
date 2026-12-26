// The order of sewing for each project, seam by seam.
// Rule of thumb: keep everything flat for as long as possible, and close it into a tube last.

// What to do at every single seam. Shown as a reminder, not as ticks.
export function seamRoutine(f) {
  const tips = (f.steps || []).filter((s) => s.phase === 'sew').map((s) => `${s.title}. ${s.detail}`);
  if (f.sheer) {
    return [
      `Wrong sides together, match both ends, then the middle. ${f.hold}`,
      ...tips,
      'Sew 5 mm from the edge, then trim to 3 mm.',
      'Fold right sides together and sew again, 1 cm from the fold. The raw edge is now hidden inside.',
      f.press,
    ];
  }
  const list = [`Right sides together, match both ends, then the middle. ${f.hold}`, ...tips];
  list.push(f.id === 'leatherette'
    ? 'Sew at your seam allowance without pulling. Tie the threads at both ends.'
    : 'Sew at your seam allowance without pulling. Go back and forth 3 stitches at both ends.');
  list.push(f.press);
  if (!f.edge.startsWith('Not needed')) list.push(`Finish the raw edges: ${f.edge.charAt(0).toLowerCase()}${f.edge.slice(1)}.`);
  return list;
}

// Returns [id, title, detail, why] in sewing order.
export function sewingOrder(m, f, o) {
  const knit = !!f.stretch;
  const Press = f.noIron ? 'Flatten' : 'Press';
  const press = Press.toLowerCase();
  const list = [];
  const s = (id, title, detail, why) => list.push([id, title, detail, why]);

  // Seams that several garments share
  const stay = () => (knit
    ? s('stay', 'Cut tape for the shoulders', 'Clear elastic or thin ribbon, exactly the shoulder length on your paper pattern. Sew it into the shoulder seams.', 'The shoulders stretch, and the front and back no longer match.')
    : s('stay', 'Sew one line around each neck edge', 'Just inside the seam allowance, on the front and the back separately.', 'The curve stretches while you handle it, and the neck gapes.'));
  const flatBand = () => {
    s('shoulder-1', 'Sew the first shoulder only', 'Lay the tape on the stitching line and match both ends. Leave the other shoulder open.', 'With both shoulders closed, you have to sew the neckband on as a small circle.');
    s('band', 'Sew the neckband on flat', 'Fold the band lengthwise and press it. Mark quarters on the band and the neckline, clip them together, and stretch only the band to fit.', 'The neck ends up wavy or puckered on one side.');
    s('band-top', 'Press the band, then stitch the seam down', 'Press the seam allowance towards the shirt. Sew it down from the outside, 3 mm below the band, with a narrow zigzag or a twin needle.', 'The band flips up, and the neck looks homemade.');
    s('shoulder-2', 'Sew the second shoulder, straight through the band', 'Start at the neck and match the band edges exactly. Press the seam to the back and tack it down at the neck.', 'One side of the neck sits higher than the other, right where people look.');
  };
  const flatSleeves = (extra = '') => s('sleeves', 'Sew both sleeves on flat', `The sides are still open. Check left and right first. Clip the middle of the sleeve to the shoulder seam, then both ends, then the rest.${extra}`, 'If you close the sides first, you have to fit a round sleeve into a round hole.');
  const tryOn = (what) => s('try', 'Try it on before the final seams', what, 'Fixing the fit later means unpicking everything twice.');
  const longSide = () => s('sides', 'Close each sleeve and side in one long seam', 'Match the underarm seams first. Sew from the sleeve end to the underarm, then down to the hem.', 'The underarm seams miss each other and make a lump.');
  const waistband = () => {
    s('waistband', 'Sew the waistband to the outside', 'Match the centres and side seams first. Leave about 3 cm extra at one end, so it can overlap and close.', 'The waistband is too short to close, or the sides sit unevenly.');
    s('waistband-in', 'Fold the waistband inside and stitch it down', `${Press} the inside edge so it just covers the seam. Baste it, then sew from the outside, right along the seam line.`, 'The stitching misses the inside edge, and the waistband comes loose.');
  };

  switch (m.id) {
    case 'tshirt':
      stay();
      if (knit) flatBand();
      else {
        s('shoulders', 'Sew both shoulders', 'Match the neck end first, then the armhole end.', 'Everything after this hangs from the shoulders.');
        s('neck', 'Finish the neck with bias binding', 'Check that your head fits first. Sew the binding on, clip the curve, fold it inside and stitch it down.', 'This fabric does not stretch, so a T-shirt neckband puckers.');
      }
      flatSleeves();
      tryOn('Baste the sides with long stitches. Lift your arms and check the width.');
      longSide();
      break;

    case 'shirt':
      stay();
      s('fronts', 'Finish both front edges', `Fold each button edge twice, ${press} it, and stitch it down. Check that both fronts are the same length.`, 'The two fronts end at different heights when you button them.');
      s('pocket', 'Add pockets while the front is flat', `No pocket? Tick this and move on. ${Press} the edges in, then sew the sides and the bottom.`, 'It is much harder to sew a pocket on straight once the shirt is closed.');
      s('shoulders', 'Sew both shoulders', 'Match the neck ends first. If the back has a yoke, sew the yoke on first.', 'The collar will not fit if the shoulders are off.');
      s('collar', 'Make the collar on its own', `Sew the outer edges, trim the corners, turn it out gently and ${press} it. Fold it in half to check that both points match. A straight band collar is easier for your first shirt.`, 'The points come out uneven, and you cannot fix them once the collar is on.');
      s('collar-on', 'Sew the collar on from the centre back', 'Clip the middle first, then the two front ends, then the rest. Fold the inside edge under and stitch it down.', 'The collar sits off centre.');
      s('slits', 'Finish the sleeve slits while the sleeves are flat', 'Bind each slit with a strip of bias tape. Short sleeves have no slits or cuffs, so they are the easy choice.', 'You cannot reach the slit properly once the sleeve is a tube.');
      flatSleeves();
      tryOn('Baste the sides with long stitches. Cross your arms and check the back.');
      longSide();
      s('cuffs', 'Sew the cuffs on', `Short sleeves? Tick this and move on. Match the cuff ends to the slit edges, fold the inside under and stitch it down. ${Press} it flat.`, 'The cuff ends stick out past the slit and do not line up.');
      break;

    case 'dress':
      stay();
      if (knit) {
        flatBand();
        s('sleeves', 'Sew the sleeves on flat, or finish the armholes', 'The sides are still open. Clip the middle of the sleeve to the shoulder seam, then both ends, then the rest. With no sleeves, sew a band on like the neck.', 'If you close the sides first, you have to work on a small round hole.');
      } else {
        s('darts', 'Sew the darts', `Sew from the wide end to nothing at the tip and tie the threads. ${Press} waist darts towards the middle and bust darts down.`, 'You get a small pointed bump at the end of each dart.');
        s('waist', 'Join the top to the skirt, piece by piece', 'No waist seam? Tick this and move on. Join front to front and each back half to its skirt half, matching the darts.', 'With the sides closed, you have to join two circles that rarely match.');
        s('zip', 'Sew the zip into the open back', 'Baste it first and test it. Use the zip foot. Check that the waist seam lines up on both sides, then close the back seam below the zip.', 'The zip comes out wavy, or one side sits higher.');
        s('shoulders', 'Sew both shoulders', 'Match the neck ends first.', 'The neck finish will not fit if the shoulders are off.');
        if (o.lined) s('lining', 'Make the lining and sew it to the neck', `Sew its darts and shoulders, and leave its sides open. Join it at the neck, right sides together, clip the curve, turn it in and ${press}.`, 'The neck edge rolls out, and the lining shows.');
        else s('neck', 'Finish the neck with bias binding', `Sew it on from one side of the zip to the other. Clip the curve, fold it inside, ${press} it and stitch it down.`, 'The neck stretches and gapes.');
        s('sleeves', 'Sew the sleeves on flat, or bind the armholes', 'The sides are still open. Clip the middle of the sleeve to the shoulder seam, then both ends, then the rest. If you skip sleeves, bind the armholes now.', 'If you close the sides first, you have to work on a small round hole.');
      }
      tryOn('Baste the sides with long stitches. Sit down and lift your arms.');
      s('sides', 'Close each side in one long seam', `Match the underarm and the waist first, then sew down to the hem.${o.lined && !knit ? ' Close the lining sides separately.' : ''}`, 'The waist seams miss each other at the side.');
      if (knit && o.lined) s('lining', 'Join the lining at the waist or the neck', 'It must stretch as much as the outside. Tack it at the side seams too.', 'A lining that does not stretch stops the dress from stretching.');
      break;

    case 'skirt':
      s('darts', 'Sew the darts', `No darts, as in a circle skirt? Tick this and move on. Sew from the wide end to nothing at the tip and tie the threads. ${Press} them towards the middle.`, 'You get a small pointed bump at the end of each dart.');
      s('zip', 'Sew the zip while the back is flat', 'Baste it first and test it. Use the zip foot, then close the back seam below the zip.', 'The zip comes out wavy, or one side sits higher.');
      tryOn('Baste the sides with long stitches. Sit down in it.');
      s('sides', 'Close both sides', 'Match the waist and the hem first, then the hips.', 'The hem ends up uneven at the side seams.');
      if (o.lined) s('lining', 'Drop the lining inside', 'Sew it like a second skirt with a gap for the zip. Put wrong sides together and baste them at the waist.', 'The lining twists inside the skirt.');
      waistband();
      break;

    case 'elastic':
      s('pocket', 'Add pockets while the pieces are flat', 'No pockets? Tick this and move on. Check that both sit at the same height.', 'You cannot sew a pocket on neatly once the leg is a tube.');
      s('legs', 'Close each leg, or the sides of the skirt', 'Trousers: sew the outside and the inside of each leg, so you have two tubes. Skirt: sew the two sides and go straight to the waist.', 'Joining the two legs first leaves you with the long seams in a bulky pile.');
      s('crotch', 'Put one leg inside the other and sew the curve', 'Skirt? Tick this and move on. Turn one leg right side out and slide it inside the other. Match the inside leg seams, sew the whole curve, then sew it again on top.', 'This seam takes the most strain, and it will split when you sit down.');
      tryOn('Tie the elastic around your waist over the fabric. Check the length and the height at the back.');
      s('casing', 'Make the tunnel for the elastic', `Fold the top 1 cm, then fold again by the width of the elastic plus 1 cm. ${Press} it and sew close to the lower fold. Leave a 5 cm gap at the back.`, 'The elastic gets stuck, or rolls around inside.');
      s('elastic', 'Pull the elastic through and join it', 'Try it around your waist first. Use a safety pin, check it is not twisted, overlap the ends by 2 cm and zigzag across them. Close the gap.', 'It digs in, falls down or twists.');
      s('elastic-hold', 'Spread the gathers and stitch down the side seams', 'Sew straight down through the elastic at both sides.', 'The elastic twists in the wash.');
      break;

    case 'trousers':
      s('back', 'Finish the back pieces while they are flat', `Sew the darts or the yoke, then the back pockets. ${Press} them, and check that both pockets sit at the same height.`, 'Uneven back pockets are the first thing people see.');
      s('pocket', 'Sew the front pockets', `No front pockets? Tick this and move on. ${Press} the opening, stitch along its edge, then close the pocket bag.`, 'You cannot reach them once the legs are closed.');
      s('zip', 'Sew the zip into the front', 'Practise once on scraps. Baste it and test it, then sew the front curve below the zip twice. For your first pair, a zip in the side seam is easier.', 'The fly is the hardest part, and it sits in the middle of the front.');
      s('back-seam', 'Sew the centre back seam twice', 'The second line goes right on top of the first.', 'It takes the most strain, and it will split when you sit down.');
      s('inside-leg', 'Sew the inside legs in one line', 'Match the front and back seams at the crotch first. Sew from one ankle, across the crotch, to the other ankle.', 'The four seams do not meet, and it pulls when you walk.');
      tryOn('Baste the outside legs with long stitches. Sit down, and take in the sides if you need to.');
      s('sides', 'Close the outside legs', 'Match the hip and the knee before the rest.', 'One leg twists around to the front.');
      waistband();
      break;

    case 'jacket':
      stay();
      s('pocket', 'Sew the pockets while the fronts are flat', 'No pockets? Tick this and move on. Patch pockets are the easy choice.', 'You cannot place them straight once the jacket is closed.');
      s('panels', 'Sew darts and long panel seams', `No darts or panels? Tick this and move on. ${Press} each one before the next.`, 'The shape is lost under the other layers.');
      s('shoulders', 'Sew both shoulders', 'Match the neck ends first.', 'The collar will not fit if the shoulders are off.');
      flatSleeves(' This needs a loose, dropped shoulder, which is the easy choice.');
      tryOn('Baste the sides with long stitches. Wear what you will wear under it, and cross your arms.');
      longSide();
      s('collar', 'Make the collar on its own', `Sew the outer edges, trim the corners, turn it out and ${press} it. Fold it in half to check that both sides match.`, 'The collar comes out uneven, and you cannot fix it once it is on.');
      if (o.lined) s('lining', 'Sew the lining like a second jacket', 'Join it to the front facings. Leave a 20 cm gap in one sleeve seam of the lining.', 'Without a gap, you cannot turn the jacket the right way out.');
      s('facing', 'Sandwich the collar between the jacket and the facing', `Clip from the centre back outwards, then sew the neck and both fronts. Trim the layers to different widths and clip the curves. Turn and ${press}.`, 'The edges stay thick and roll outwards.');
      if (o.lined) s('lining-close', 'Join the lining at the hem and sleeves, then close the gap', 'Leave the lining a little loose, with a small fold at the hem.', 'A tight lining pulls the whole jacket up.');
      else s('inside', 'Cover the inside seams', f.frays || f.id === 'wool' ? 'Wrap the seam allowances in bias tape, or finish them again neatly.' : 'Stitch the seam allowances down flat.', 'You see the inside every time you take it off.');
      break;

    case 'tote':
      s('straps', 'Make both straps', `Fold the long edges to the middle, fold again, ${press}, and sew along both sides. Check that they are the same length.`, 'Uneven straps make the bag hang crooked.');
      if (o.lined) {
        s('straps-on', 'Baste the straps to the outside pieces', 'Loops pointing down, raw ends at the top edge, the same distance from each side. Check for twists.', 'You sew a twisted strap in for good.');
        s('sides', 'Sew the outside bag, then the lining', 'Sides and bottom for both. Leave a 12 cm gap in the bottom of the lining.', 'Without a gap, you cannot turn the bag the right way out.');
        s('join', 'Put the outside bag into the lining and sew the top', 'Right sides together, side seams matched. Sew over the straps twice.', 'The straps rip out, because they carry all the weight.');
        s('turn', 'Turn it out, close the gap and stitch around the top', `${Press} the top edge first, then sew 5 mm from it.`, 'The lining keeps rolling up over the edge.');
      } else {
        s('top', 'Hem the top of each piece while it is flat', `Fold 1 cm, then 3 cm, ${press} and stitch.`, 'Hemming a closed bag is harder, and the edge comes out wavy.');
        s('straps-on', 'Sew the straps on with a box and an X', 'The same distance from each side, on both pieces. Check for twists first.', 'The straps rip out, because they carry all the weight.');
        s('sides', 'Sew the sides and the bottom', 'Match the top hems first. Sew the first 3 cm twice.', 'The top edges do not line up, and the bag tears there first.');
      }
      break;

    case 'cushion':
      s('opening', 'Finish the opening first', `Envelope back: fold the overlapping edge of both back pieces twice, ${press} and stitch. Zip: sew it between the front and back along the bottom edge.`, 'You cannot reach the opening once the cover is closed.');
      s('layers', 'Stack the pieces', 'Envelope: front facing up, then both backs facing down, overlapping by about 10 cm. Zip: open it halfway, then right sides together.', 'You sew it inside out, or cannot turn it.');
      s('around', 'Sew all the way around', 'Stop with the needle down at each corner, lift the foot and turn. Sew twice over the overlap.', 'The corners come out round, and the opening tears.');
      break;

    case 'pouch':
      s('zip', o.lined ? 'Sandwich the zip between the outside and the lining' : 'Sew the zip to the first piece', o.lined ? 'Outside piece facing up, zip facing down, lining facing down on top. Sew the edge with the zip foot. Repeat on the other side.' : 'Put the zip face down on the right side of the fabric, sew with the zip foot, then repeat on the other side.', 'The zip ends up inside out.');
      s('zip-top', 'Stitch along both sides of the zip', `${Press} the fabric away from the zip first, then sew 3 mm from the fold.`, 'The fabric catches in the zip every time.');
      s('zip-open', 'Open the zip halfway', 'Do it now.', 'With the zip closed, you cannot turn the pouch the right way out.');
      s('around', 'Sew around the outside', o.lined ? 'Outside pieces together, lining pieces together. Leave a 7 cm gap in the bottom of the lining.' : 'Right sides together, sides and bottom. Go slowly over the ends of the zip.', 'The zip ends bunch up at the corners.');
      if (o.lined) s('turn', 'Turn it out and close the gap', 'Push the corners out gently, stitch the gap closed, then push the lining inside.', 'The lining has a hole, and your things fall into it.');
      break;

    case 'curtains':
      s('widths', 'Join the widths', 'One width per curtain? Tick this and move on. Match the print at the stitching line and sew from top to bottom.', 'The pattern jumps in the middle of the curtain.');
      s('side-hems', 'Hem the two long sides', `Fold 2.5 cm twice, ${press} the whole length, then stitch.`, 'The sides curl and hang wavy.');
      if (o.lined) s('lining', 'Add the lining', 'Make it about 3 cm narrower and shorter than the curtain. Stitch it to the side hems.', 'The lining shows at the edges or pulls the curtain.');
      s('heading', 'Sew the heading tape at the top', 'Fold the top edge over first. Sew the top and bottom of the tape in the same direction, and keep the cords free.', 'The top twists, or the cords do not pull.');
      break;

    case 'hem':
      s('try', 'Baste it and try it on again', 'Look in a mirror from the front and the back.', 'You find out it is crooked after sewing it.');
      s('slow', 'Sew slowly with the needle just inside the fold', 'Start at an inside seam, where it shows least.', 'The stitches miss the fold, and the hem drops.');
      break;
  }
  return list;
}
