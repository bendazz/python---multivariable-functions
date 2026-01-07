(function () {
  const app = document.getElementById('app');
  const regenBtn = document.getElementById('regen');

  // Helper: render inline/display LaTeX with $...$ and $$...$$
  const renderLatex = (root) => {
    if (!window.renderMathInElement) return;
    window.renderMathInElement(root, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false },
      ],
      throwOnError: false,
    });
  };

  // Helper: escape HTML in prompts and preserve line breaks
  const escapeHtml = (s) => s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const formatPrompt = (s) => escapeHtml(s).replace(/\n/g, '<br>');

  // Helper: pretty tuple latex from array of numbers or latex fragments
  const tupleLatex = (arr) => `(${arr.join(', ')})`;

  // Random helpers
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const sample = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const gcd = (a, b) => {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = b; b = a % b; a = t; }
    return a || 1;
  };
  const fracLatex = (n, d) => {
    if (d === 0) return '\\text{undefined}';
    const sign = (n * d) < 0 ? '-' : '';
    n = Math.abs(n); d = Math.abs(d);
    const g = gcd(n, d);
    n /= g; d /= g;
    if (d === 1) return sign + String(n);
    return sign + `\\tfrac{${n}}{${d}}`;
  };

  // Build a fresh set of 10 questions with randomized evaluation points AND randomized function forms
  const generateQuestions = () => {
    const nz = (min, max) => { let v = 0; while (v === 0) v = randInt(min, max); return v; };

    const triples = [
      [3, 4, 12], [5, 12, 0], [6, 8, 0], [7, 24, 0], [8, 15, 0], [9, 12, 0], [1, 2, 2]
    ];

    const q1 = () => {
      const x0 = randInt(-5, 5), y0 = randInt(-5, 5);
      const k1 = randInt(-4, 4), k2 = randInt(-4, 4), k3 = randInt(-4, 4);
      const variants = [
        {
          latex: `Let $f(x,y) = ${k1 === 0 ? '' : `${k1}x^2`} ${k1 && k2 ? (k2 >= 0 ? ' + ' : ' - ') : ''}${k2 === 0 ? '' : `${Math.abs(k2)}y`}${k1 || k2 ? '' : 'x^2 - 3y'}$.\n\nCompute $f(${x0},${y0})$.`,
          compute: () => (k1 || k2 ? (k1 * (x0 ** 2) + k2 * y0) : (x0 ** 2 - 3 * y0)),
        },
        {
          latex: `Let $f(x,y) = ${k1}x + ${k2}y^2 ${k3 >= 0 ? '+ ' + k3 : '- ' + Math.abs(k3)}$.\n\nCompute $f(${x0},${y0})$.`,
          compute: () => k1 * x0 + k2 * (y0 ** 2) + k3,
        },
        {
          latex: `Let $f(x,y) = ${k1}xy ${k2 >= 0 ? '+ ' + k2 : '- ' + Math.abs(k2)}x ${k3 >= 0 ? '+ ' + k3 : '- ' + Math.abs(k3)}y$.\n\nCompute $f(${x0},${y0})$.`,
          compute: () => k1 * x0 * y0 + k2 * x0 + k3 * y0,
        },
        {
          latex: `Let $f(x,y) = x^2 + y^2 ${k1 >= 0 ? '+ ' + k1 : '- ' + Math.abs(k1)}x ${k2 >= 0 ? '+ ' + k2 : '- ' + Math.abs(k2)}y$.\n\nCompute $f(${x0},${y0})$.`,
          compute: () => x0 ** 2 + y0 ** 2 + k1 * x0 + k2 * y0,
        },
      ];
      const v = sample(variants);
      return { id: 1, latex: v.latex, compute: v.compute };
    };

    const q2 = () => {
      const x0 = randInt(-5, 5), y0 = randInt(-5, 5), z0 = randInt(-5, 5);
      const a = randInt(-3, 3), b = randInt(-3, 3), c = randInt(-3, 3);
      const variants = [
        {
          latex: `Let $f(x,y,z) = 2x - y + \\tfrac{1}{2}z^2$.\n\nCompute $f(${x0},${y0},${z0})$.`,
          compute: () => 2 * x0 - y0 + 0.5 * (z0 ** 2),
        },
        {
          latex: `Let $f(x,y,z) = ${a}x + ${b}y + ${c}z$.\n\nCompute $f(${x0},${y0},${z0})$.`,
          compute: () => a * x0 + b * y0 + c * z0,
        },
        {
          latex: `Let $f(x,y,z) = x^2 + y + z$.\n\nCompute $f(${x0},${y0},${z0})$.`,
          compute: () => x0 ** 2 + y0 + z0,
        },
        {
          latex: `Let $f(x,y,z) = xyz ${a >= 0 ? '+ ' + a : '- ' + Math.abs(a)}x$.\n\nCompute $f(${x0},${y0},${z0})$.`,
          compute: () => x0 * y0 * z0 + a * x0,
        },
      ];
      const v = sample(variants);
      return { id: 2, latex: v.latex, compute: v.compute };
    };

    const q3 = () => {
      const x0 = randInt(-8, 8), y0 = randInt(-8, 8);
      const a = randInt(-3, 3), b = randInt(-3, 3), c = randInt(-3, 3), d = randInt(-3, 3);
      const variants = [
        { latex: `Let $\\mathbf{f}(x,y) = (\\,x+y,\\; x-y\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0})$.`, compute: () => [x0 + y0, x0 - y0] },
        { latex: `Let $\\mathbf{f}(x,y) = (\\,2x - y,\\; x + 2y\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0})$.`, compute: () => [2 * x0 - y0, x0 + 2 * y0] },
        { latex: `Let $\\mathbf{f}(x,y) = (\\,${a}x + ${b}y,\\; ${c}x + ${d}y\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0})$.`, compute: () => [a * x0 + b * y0, c * x0 + d * y0] },
        { latex: `Let $\\mathbf{f}(x,y) = (\\,xy,\\; x^2 + y^2\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0})$.`, compute: () => [x0 * y0, x0 ** 2 + y0 ** 2] },
      ];
      const v = sample(variants);
      return { id: 3, latex: v.latex, compute: v.compute };
    };

    const q4 = () => {
      const x0 = randInt(-5, 5), y0 = randInt(-5, 5), z0 = randInt(-5, 5);
      const variants = [
        { latex: `Let $\\mathbf{f}(x,y,z) = (\\,xy,\\; yz - x\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0},${z0})$.`, compute: () => [x0 * y0, y0 * z0 - x0] },
        { latex: `Let $\\mathbf{f}(x,y,z) = (\\,x + yz,\\; y - xz\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0},${z0})$.`, compute: () => [x0 + y0 * z0, y0 - x0 * z0] },
        { latex: `Let $\\mathbf{f}(x,y,z) = (\\,x^2 - z,\\; xy + z\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0},${z0})$.`, compute: () => [x0 ** 2 - z0, x0 * y0 + z0] },
      ];
      const v = sample(variants);
      return { id: 4, latex: v.latex, compute: v.compute };
    };

    const q5 = () => {
      const x0 = randInt(-4, 4), y0 = randInt(-4, 4), z0 = randInt(-4, 4);
      const variants = [
        { latex: `Let $\\mathbf{f}(x,y,z) = (\\,x+y+z,\\; xy+yz+zx,\\; xyz\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0},${z0})$.`, compute: () => [x0 + y0 + z0, x0 * y0 + y0 * z0 + z0 * x0, x0 * y0 * z0] },
        { latex: `Let $\\mathbf{f}(x,y,z) = (\\,x^2,\\; y^2,\\; z^2\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0},${z0})$.`, compute: () => [x0 ** 2, y0 ** 2, z0 ** 2] },
        { latex: `Let $\\mathbf{f}(x,y,z) = (\\,x+y,\\; y+z,\\; z+x\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0},${z0})$.`, compute: () => [x0 + y0, y0 + z0, z0 + x0] },
        { latex: `Let $\\mathbf{f}(x,y,z) = (\\,xy,\\; yz,\\; zx\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0},${z0})$.`, compute: () => [x0 * y0, y0 * z0, z0 * x0] },
      ];
      const v = sample(variants);
      return { id: 5, latex: v.latex, compute: v.compute };
    };

    const q6 = () => {
      const x0 = randInt(-6, 6), y0 = randInt(-6, 6);
      const variants = [
        { latex: `Let $\\mathbf{f}(x,y) = (\\,x^2,\\; 2xy,\\; y^2\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0})$.`, compute: () => [x0 ** 2, 2 * x0 * y0, y0 ** 2] },
        { latex: `Let $\\mathbf{f}(x,y) = (\\,x,\\; y,\\; x+y\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0})$.`, compute: () => [x0, y0, x0 + y0] },
        { latex: `Let $\\mathbf{f}(x,y) = (\\,x^2 - y,\\; y^2 - x,\\; xy\\,)$.\n\nCompute $\\mathbf{f}(${x0},${y0})$.`, compute: () => [x0 ** 2 - y0, y0 ** 2 - x0, x0 * y0] },
      ];
      const v = sample(variants);
      return { id: 6, latex: v.latex, compute: v.compute };
    };

    const q7 = () => {
      const [tx, ty, tz] = sample(triples);
      const variants = [
        { latex: `Let $f(x,y,z) = \\sqrt{x^2 + y^2 + z^2}$.\n\nCompute $f(${tx},${ty},${tz})$.`, compute: () => Math.sqrt(tx ** 2 + ty ** 2 + tz ** 2) },
        { latex: `Let $f(x,y,z) = \\sqrt{x^2 + 2y^2 + 3z^2}$.\n\nCompute $f(${tx},${ty},${tz})$.`, compute: () => Math.sqrt(tx ** 2 + 2 * (ty ** 2) + 3 * (tz ** 2)) },
      ];
      const v = sample(variants);
      return { id: 7, latex: v.latex, compute: v.compute };
    };

    const q8 = () => {
      const x0 = nz(-6, 6), y0 = nz(-6, 6);
      const variants = [
        { latex: `Let $\\mathbf{f}(x,y) = \\left(\\,\\dfrac{x}{y},\\;\\dfrac{y}{x}\\,\\right)$.\n\nCompute $\\mathbf{f}(${x0},${y0})$.`, compute: () => [fracLatex(x0, y0), fracLatex(y0, x0)], isLatexTuple: true },
        { latex: `Let $\\mathbf{f}(x,y) = \\left(\\,\\dfrac{2x}{y},\\;\\dfrac{3y}{x}\\,\\right)$.\n\nCompute $\\mathbf{f}(${x0},${y0})$.`, compute: () => [fracLatex(2 * x0, y0), fracLatex(3 * y0, x0)], isLatexTuple: true },
        { latex: `Let $\\mathbf{f}(x,y) = \\left(\\,-\\dfrac{x}{2y},\\;\\dfrac{y}{3x}\\,\\right)$.\n\nCompute $\\mathbf{f}(${x0},${y0})$.`, compute: () => [fracLatex(-x0, 2 * y0), fracLatex(y0, 3 * x0)], isLatexTuple: true },
      ];
      const v = sample(variants);
      return { id: 8, latex: v.latex, compute: v.compute, isLatexTuple: v.isLatexTuple };
    };

    const q9 = () => {
      const A = randInt(-2, 3), B = randInt(-2, 3);
      const p = randInt(-2, 3) || 1, q = randInt(-2, 3) || 1;
      const variants = [
        { latex: `Let $f(x,y) = \\ln(xy)$.\n\nCompute $f(e^{${A}}, e^{${B}})$.`, compute: () => A + B },
        { latex: `Let $f(x,y) = \\ln(x^{${Math.abs(p)}} y^{${Math.abs(q)}})$.\n\nCompute $f(e^{${A}}, e^{${B}})$.`, compute: () => Math.abs(p) * A + Math.abs(q) * B },
        { latex: `Let $f(x,y) = \\ln x - \\ln y$.\n\nCompute $f(e^{${A}}, e^{${B}})$.`, compute: () => A - B },
      ];
      const v = sample(variants);
      return { id: 9, latex: v.latex, compute: v.compute };
    };

    const q10 = () => {
      const x0 = randInt(-4, 4), y0 = randInt(-4, 4), z0 = randInt(-4, 4);
      const a = randInt(-3, 3), b = randInt(-3, 3), c = randInt(-3, 3);
      const variants = [
        {
          latex: `Let $F(x,y,z) = xy + yz + zx$ and $\\nabla F(x,y,z) = (\\,y+z,\\; x+z,\\; x+y\\,)$.\n\nCompute $\\nabla F(${x0},${y0},${z0})$.`,
          compute: () => [y0 + z0, x0 + z0, x0 + y0],
        },
        {
          latex: `Let $F(x,y,z) = x^2 + y^2 + z^2$ and $\\nabla F(x,y,z) = (\\,2x,\\; 2y,\\; 2z\\,)$.\n\nCompute $\\nabla F(${x0},${y0},${z0})$.`,
          compute: () => [2 * x0, 2 * y0, 2 * z0],
        },
        {
          latex: `Let $F(x,y,z) = xyz$ and $\\nabla F(x,y,z) = (\\,yz,\\; xz,\\; xy\\,)$.\n\nCompute $\\nabla F(${x0},${y0},${z0})$.`,
          compute: () => [y0 * z0, x0 * z0, x0 * y0],
        },
        {
          latex: `Let $F(x,y,z) = ${a}xy + ${b}yz + ${c}zx$ and $\\nabla F(x,y,z) = (\\,${a}y + ${c}z,\\; ${a}x + ${b}z,\\; ${b}y + ${c}x\\,)$.\n\nCompute $\\nabla F(${x0},${y0},${z0})$.`,
          compute: () => [a * y0 + c * z0, a * x0 + b * z0, b * y0 + c * x0],
        },
      ];
      const v = sample(variants);
      return { id: 10, latex: v.latex, compute: v.compute };
    };

    const Q = [q1(), q2(), q3(), q4(), q5(), q6(), q7(), q8(), q9(), q10()];
    return Q;
  };

  // Build and render a question set
  const buildSet = () => {
    const Q = generateQuestions();
    app.innerHTML = '';
    const frag = document.createDocumentFragment();
    Q.forEach(q => frag.appendChild(buildCard(q)));
    app.appendChild(frag);
    renderLatex(app);
  };

  const makeAnswerLatex = (value) => {
    if (Array.isArray(value)) return `$${tupleLatex(value)}$`;
    return `$${String(value)}$`;
  };

  const buildCard = ({ id, latex, compute, isLatexTuple }) => {
    const card = document.createElement('section');
    card.className = 'question';
    card.innerHTML = `
      <h2>Question ${id}</h2>
      <div class=\"prompt\">${formatPrompt(latex)}</div>
      <div class=\"controls\">
        <button class=\"reveal\" type=\"button\" aria-controls=\"answer-${id}\" aria-expanded=\"false\">Reveal answer</button>
      </div>
      <div id=\"answer-${id}\" class=\"answer\" role=\"region\" aria-label=\"Answer ${id}\"></div>
    `;

    const btn = card.querySelector('button.reveal');
    const ans = card.querySelector('#answer-' + id);

    btn.addEventListener('click', () => {
      const val = compute();
      const latexAns = isLatexTuple ? `$${tupleLatex(val)}$` : makeAnswerLatex(val);
      ans.innerHTML = `<strong>Answer:</strong> ${latexAns}`;
      ans.classList.add('visible');
      btn.setAttribute('aria-expanded', 'true');
      // Render just the newly inserted answer
      renderLatex(ans);
    });

    return card;
  };

  // Initial build
  buildSet();

  // Regenerate on button click
  if (regenBtn) {
    regenBtn.addEventListener('click', () => {
      buildSet();
    });
  }
})();