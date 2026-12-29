// Presentation only. Read the protected player text directly, including its spelling.
(() => {
  const compact = text => text.replace(/\s+/g, ' ').trim();
  function layout(level, source) {
    const root = document.createElement('div');
    root.className = 'vl-rules';
    const node = (parent, tag, text = '', cls = '') => {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      el.textContent = text;
      parent.append(el, ' ');
      return el;
    };
    function list(parent, lines, prefix) {
      const ul = node(parent, 'ul');
      for (const line of lines) {
        const li = node(ul, 'li');
        const label = prefix && line.match(prefix)?.[0];
        if (label) {
          node(li, 'strong', label);
          li.append(line.slice(label.length).trimStart());
        } else li.textContent = line;
      }
    }
    const sections = source.trim().split(/\n\s*\n/);
    const group = (parent, title, tone = '') => {
      const section = node(parent, 'section', '', 'vl-section '+tone);
      node(section, 'h4', title);
      return section;
    };
    const grid = () => node(root, 'div', '', 'vl-grid');
    const lines = s => s.split('\n');
    const blocks = sections.map(compact);
    switch (+level) {
      case 1: {
        list(root, lines(sections[0]), /^1d10/);
        const [title, trigger, ...rest] = lines(sections[1]);
        list(group(root, title), [trigger, rest.join(' ')], /^(?:4th lump|8 healing)/);
        const [failure, ...damage] = lines(sections[2]);
        const organ = group(root, failure);
        list(organ, [damage.join(' ')], /^40 necrotic damage/);
        list(organ, blocks.slice(3,-1), /^\w+ - [^0-9]+?(?= -1 stat)/);
        list(organ, blocks.slice(-1), /^Removed by reverse curse/);
        break;
      }
      case 3:
        list(root, blocks, /^(?:False Vitality|White Flash|Organ failure buffed)/);
        break;
      case 6:
        list(root, lines(sections[0]), /^(?:For each organ failure procced,|If your needed roll would be over 20,)/);
        break;
      case 11: {
        list(root, blocks.slice(0,3), /^(?:Limb Augments|Augmenting the same limbs)/);
        const augments = sections[3].split(/\n(?=(?:Arm|Leg) (?:Decay|Enhancement) [12]\n)/);
        const pairs = grid();
        for (const item of augments) {
          const [title,...description] = lines(item);
          list(group(pairs,title,title.includes('Enhancement')?'vl-benefit':''),[description.join(' ')]);
        }
        list(root, blocks.slice(4), /^Further Organ Failure procs/);
        break;
      }
      case 18: {
        list(root, blocks[0].split(/ (?=Further sure-hits)/), /^Sure-hit effect/);
        const tracks = grid();
        for (const block of sections.slice(1)) {
          const [title,...steps] = lines(block);
          list(group(tracks,title,title==='Invigoration'?'vl-benefit':''),steps,/^Level \d+/);
        }
        break;
      }
      default: return null;
    }
    // If the source structure changes, fall back to the original rather than drop any text.
    return compact(root.textContent) === compact(source) ? root : null;
  }
  window.vitalLinkLayout = layout;
  for (const card of document.querySelectorAll('[data-vital-link] .ra-skill')) {
    const effect = card.querySelector('.ra-effect + div');
    if (!effect) continue;
    const view = layout(card.dataset.tierLevel, effect.textContent);
    if (view) effect.replaceWith(view);
  }
})();
