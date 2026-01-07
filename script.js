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

  // Build a fresh set of 10 questions with randomized evaluation points
  const generateQuestions = () => {
    // Safe non-zero helper
    const nz = (min, max) => {
      let v = 0; while (v === 0) v = randInt(min, max); return v;
    };

    // Choose some Pythagorean-like triples to keep sqrt nice
    const triples = [
      [3, 4, 12], [5, 12, 0], [6, 8, 0], [7, 24, 0], [8, 15, 0], [9, 12, 0]
    ];
    const [tx, ty, tz] = sample(triples);

    const a1 = randInt(-5, 5), b1 = randInt(-5, 5);
    const a2 = randInt(-5, 5), b2 = randInt(-5, 5), c2 = randInt(-5, 5);
    const a3 = randInt(-8, 8), b3 = randInt(-8, 8);
    const a4 = randInt(-5, 5), b4 = randInt(-5, 5), c4 = randInt(-5, 5);
    const a5 = randInt(-4, 4), b5 = randInt(-4, 4), c5 = randInt(-4, 4);
    const a6 = randInt(-6, 6), b6 = randInt(-6, 6);
    const a8 = nz(-6, 6), b8 = nz(-6, 6);
    const eA = randInt(-2, 3), eB = randInt(-2, 3);
    const a10 = randInt(-4, 4), b10 = randInt(-4, 4), c10 = randInt(-4, 4);

    const Q = [
      {
        id: 1,
        latex: `Let $f(x,y) = x^2 - 3y$.\n\nCompute $f(${a1},${b1})$.`,
        compute: () => a1 ** 2 - 3 * b1,
      },
      {
        id: 2,
        latex: `Let $f(x,y,z) = 2x - y + \\tfrac{1}{2}z^2$.\n\nCompute $f(${a2},${b2},${c2})$.`,
        compute: () => 2 * a2 - b2 + 0.5 * (c2 ** 2),
      },
      {
        id: 3,
        latex: `Let $\\mathbf{f}(x,y) = (\\,x+y,\\; x-y\\,)$.\n\nCompute $\\mathbf{f}(${a3},${b3})$.`,
        compute: () => [a3 + b3, a3 - b3],
      },
      {
        id: 4,
        latex: `Let $\\mathbf{f}(x,y,z) = (\\,xy,\\; yz - x\\,)$.\n\nCompute $\\mathbf{f}(${a4},${b4},${c4})$.`,
        compute: () => [a4 * b4, b4 * c4 - a4],
      },
      {
        id: 5,
        latex: `Let $\\mathbf{f}(x,y,z) = (\\,x+y+z,\\; xy+yz+zx,\\; xyz\\,)$.\n\nCompute $\\mathbf{f}(${a5},${b5},${c5})$.`,
        compute: () => [a5 + b5 + c5, a5 * b5 + b5 * c5 + c5 * a5, a5 * b5 * c5],
      },
      {
        id: 6,
        latex: `Let $\\mathbf{f}(x,y) = (\\,x^2,\\; 2xy,\\; y^2\\,)$.\n\nCompute $\\mathbf{f}(${a6},${b6})$.`,
        compute: () => [a6 ** 2, 2 * a6 * b6, b6 ** 2],
      },
      {
        id: 7,
        latex: `Let $f(x,y,z) = \\sqrt{x^2 + y^2 + z^2}$.\n\nCompute $f(${tx},${ty},${tz})$.`,
        compute: () => Math.sqrt(tx ** 2 + ty ** 2 + tz ** 2),
      },
      {
        id: 8,
        latex: `Let $\\mathbf{f}(x,y) = \\left(\\,\\dfrac{x}{y},\\;\\dfrac{y}{x}\\,\\right)$.\n\nCompute $\\mathbf{f}(${a8},${b8})$.`,
        // Latex tuple with simplified fractions
        compute: () => [fracLatex(a8, b8), fracLatex(b8, a8)],
        isLatexTuple: true,
      },
      {
        id: 9,
        latex: `Let $f(x,y) = \\ln(xy)$.\n\nCompute $f(e^{${eA}}, e^{${eB}})$.`,
        compute: () => eA + eB,
      },
      {
        id: 10,
        latex: `Let $F(x,y,z) = xy + yz + zx$ and $\\nabla F(x,y,z) = (\\,y+z,\\; x+z,\\; x+y\\,)$.\n\nCompute $\\nabla F(${a10},${b10},${c10})$.`,
        compute: () => [b10 + c10, a10 + c10, a10 + b10],
      },
    ];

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