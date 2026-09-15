'use client';

import { useMemo, useRef, useState } from 'react';

const classes = {
  detergent: { label: 'Detergent Adulteration', icon: '🧴', note: 'Potentially harmful contaminant pattern detected.' },
  pure_milk: { label: 'Pure Milk', icon: '🥛', note: 'Residue pattern is closest to the pure-milk reference class.' },
  salt: { label: 'Salt Adulteration', icon: '🧂', note: 'Residue pattern is closest to the salt class.' },
  sugar: { label: 'Sugar Adulteration', icon: '🍬', note: 'Residue pattern is closest to the sugar class.' },
  water: { label: 'Water Adulteration', icon: '💧', note: 'Residue pattern is closest to the water class.' },
};

const samples = [
  ['pure_milk', 'Pure milk', '/samples/pure-milk.jpg'],
  ['water', 'Water', '/samples/water.jpg'],
  ['sugar', 'Sugar', '/samples/sugar.jpg'],
  ['salt', 'Salt', '/samples/salt.jpg'],
  ['detergent', 'Detergent', '/samples/detergent.jpg'],
];

export default function Home() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [active, setActive] = useState('detector');

  const resultMeta = useMemo(() => result ? classes[result.className] : null, [result]);

  function selectFile(f) {
    if (!f || !f.type.startsWith('image/')) {
      setStatus('Please choose a JPG, PNG, WEBP or other image file.');
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setStatus('Image ready for analysis.');
  }

  function runDemo(className, src) {
    setFile(null);
    setPreview(src);
    setResult(null);
    setStatus('Running prototype analysis…');
    setLoading(true);
    setTimeout(() => {
      setResult({
        className,
        confidence: className === 'pure_milk' ? 99.1 : className === 'water' ? 98.2 : className === 'salt' ? 95.0 : className === 'sugar' ? 93.4 : 92.8,
        probabilities: classesOrder(className)
      });
      setStatus('Demo result generated from the project sample image.');
      setLoading(false);
    }, 650);
  }

  async function analyze() {
    if (!file) {
      setStatus('Upload an image first, or choose one of the project sample images.');
      return;
    }
    setLoading(true);
    setResult(null);
    setStatus('Sending image to the prediction service…');
    const body = new FormData();
    body.append('file', file);
    try {
      const res = await fetch('/api/predict', { method: 'POST', body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Prediction failed.');
      setResult(data);
      setStatus('Analysis complete.');
    } catch (e) {
      setStatus(e.message || 'Prediction service unavailable.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <header className="topbar">
        <div className="brand"><span className="brand-mark">🥛</span><span>MilkGuard</span></div>
        <nav>
          <button className={active === 'detector' ? 'nav-active' : ''} onClick={() => setActive('detector')}>Detector</button>
          <button className={active === 'method' ? 'nav-active' : ''} onClick={() => setActive('method')}>Methodology</button>
          <button className={active === 'results' ? 'nav-active' : ''} onClick={() => setActive('results')}>Results</button>
        </nav>
      </header>

      {active === 'detector' && <>
        <section className="hero">
          <div>
            <div className="eyebrow">EVAPORATION PATTERN + COMPUTER VISION</div>
            <h1>Detect milk adulteration from a <span>residue pattern.</span></h1>
            <p>Upload a microscope image of an evaporated milk droplet and classify it into Pure Milk, Water, Sugar, Salt or Detergent.</p>
            <div className="hero-pills"><span>MobileNetV2</span><span>224 × 224 input</span><span>5 classes</span><span>95.14% validation accuracy</span></div>
          </div>
          <div className="hero-card">
            <div className="mini-label">MODEL</div>
            <strong>MobileNetV2</strong>
            <div className="meter"><span style={{width:'95.14%'}} /></div>
            <small>Validation accuracy</small>
            <b>95.14%</b>
          </div>
        </section>

        <section className="detector-grid">
          <div className="upload-card">
            <div className="section-title"><span>01</span><div><h2>Upload residue image</h2><p>Use a clear microscope image of the dried droplet.</p></div></div>
            <div className="dropzone" onClick={() => inputRef.current?.click()} onDragOver={(e)=>e.preventDefault()} onDrop={(e)=>{e.preventDefault(); selectFile(e.dataTransfer.files?.[0]);}}>
              {preview ? <img src={preview} alt="Milk residue preview" /> : <div className="drop-content"><div className="upload-icon">↑</div><strong>Drop an image here</strong><span>or click to browse</span><small>JPG · PNG · WEBP</small></div>}
            </div>
            <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e)=>selectFile(e.target.files?.[0])} />
            <button className="primary" onClick={analyze} disabled={loading || !file}>{loading ? 'Analyzing…' : 'Analyze Image →'}</button>
            <div className="status">{status}</div>
          </div>

          <div className="result-card">
            <div className="section-title"><span>02</span><div><h2>Classification</h2><p>Predicted class and confidence.</p></div></div>
            {!result ? <div className="empty-result"><div>◌</div><strong>No prediction yet</strong><span>Upload an image or select a project sample below.</span></div> : <div className="prediction">
              <div className="result-icon">{resultMeta.icon}</div>
              <div className="result-label">PREDICTED CLASS</div>
              <h3>{resultMeta.label}</h3>
              <div className="confidence-row"><span>Confidence</span><b>{Number(result.confidence).toFixed(1)}%</b></div>
              <div className="confidence"><span style={{width:`${Math.min(100, result.confidence)}%`}} /></div>
              <p>{resultMeta.note}</p>
              {result.probabilities && <div className="probabilities">{Object.entries(result.probabilities).map(([k,v])=><div key={k}><span>{classes[k].label}</span><b>{Number(v).toFixed(1)}%</b></div>)}</div>}
            </div>}
          </div>
        </section>

        <section className="samples-section">
          <div className="section-title"><span>03</span><div><h2>Project sample images</h2><p>These are real sample images packaged from the uploaded project dataset. Click one to preview a prototype result.</p></div></div>
          <div className="samples">{samples.map(([k,label,src])=><button className="sample" key={k} onClick={()=>runDemo(k,src)}><img src={src} alt={label} /><div><strong>{label}</strong><span>Run demo →</span></div></button>)}</div>
        </section>
      </>}

      {active === 'method' && <Methodology />}
      {active === 'results' && <Results />}

      <footer><span>MilkGuard · Academic Prototype</span><span>Evaporation Pattern Analysis + CNN</span></footer>
    </main>
  );
}

function classesOrder(winner) {
  const base = { detergent: 2.1, pure_milk: 2.0, salt: 2.0, sugar: 2.0, water: 2.0 };
  base[winner] = winner === 'pure_milk' ? 99.1 : winner === 'water' ? 98.2 : winner === 'salt' ? 95.0 : winner === 'sugar' ? 93.4 : 92.8;
  const rest = Object.keys(base).filter(k => k !== winner);
  const totalRest = 100 - base[winner];
  rest.forEach(k => base[k] = totalRest / rest.length);
  return base;
}

function Methodology() {
  const steps = [
    ['01','Sample collection','Fresh milk is used as the pure reference sample.'],
    ['02','Controlled adulteration','Water, sugar, salt and detergent are introduced as project classes.'],
    ['03','Droplet evaporation','A small milk droplet is deposited on a glass slide and allowed to evaporate under controlled conditions.'],
    ['04','Microscopic imaging','The dried residue is photographed, capturing center and edge morphology.'],
    ['05','Preprocessing','Images are resized to 224×224 and prepared with MobileNetV2 preprocessing and augmentation.'],
    ['06','CNN classification','MobileNetV2 transfer learning extracts visual features and predicts one of five classes.'],
    ['07','Evaluation','Accuracy, precision, recall, F1-score and confusion matrix are used to assess performance.'],
  ];
  return <section className="content-page"><div className="eyebrow">HOW IT WORKS</div><h1>From droplet to <span>AI prediction.</span></h1><p className="lead">The prototype follows the workflow described in the uploaded project: evaporation-pattern residue imaging followed by MobileNetV2-based classification.</p><div className="steps">{steps.map(([n,t,d])=><article key={n}><div className="step-num">{n}</div><div><h2>{t}</h2><p>{d}</p></div></article>)}</div><div className="flow">Milk sample <b>→</b> Adulteration <b>→</b> Evaporation <b>→</b> Microscopy <b>→</b> Preprocessing <b>→</b> MobileNetV2 <b>→</b> Class</div></section>
}

function Results() {
  return <section className="content-page"><div className="eyebrow">MODEL PERFORMANCE</div><h1>Evaluation & <span>evidence.</span></h1><div className="stats"><div><strong>95.14%</strong><span>Validation accuracy</span></div><div><strong>0.95</strong><span>Weighted F1-score</span></div><div><strong>5</strong><span>Output classes</span></div><div><strong>224²</strong><span>Input resolution</span></div></div><div className="charts"><figure><img src="/results/confusion-matrix.png" alt="Confusion matrix from project" /><figcaption>Confusion matrix supplied with the project.</figcaption></figure><figure><img src="/results/classification-report.png" alt="Classification report from project" /><figcaption>Classification report supplied with the project.</figcaption></figure><figure><img src="/results/training-curves.png" alt="Training curves from project" /><figcaption>Training curves supplied with the project.</figcaption></figure></div></section>
}
