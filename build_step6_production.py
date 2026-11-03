# Builder script for Step 6: Production Web Application with Style 1: Academic Editorial
import os

print("Building Step 6 Production Web Application...")

# 1. Read the embedded sample CSV
with open(r'c:\file collector\code\P-Y curve\index.html', 'r', encoding='utf-8') as f:
    html = f.read()

s_tag = '<script type="text/plain" id="sample">'
e_tag = '</script>'
s_idx = html.find(s_tag)
e_idx = html.find(e_tag, s_idx)
sample_csv = html[s_idx + len(s_tag):e_idx].strip()
print(f"Sample CSV verified: {len(sample_csv)} characters, {len(sample_csv.splitlines())} lines.")

# 2. Construct the full production HTML with Style 1: Academic Editorial
prod_html = """<!doctype html>
<html lang="th" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>P-Y Curve Pro — Academic &amp; Research Edition</title>

<!-- External Libraries: SheetJS (XLSX), Plotly.js, KaTeX -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/plotly.js/2.27.0/plotly.min.js"></script>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">
<script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js"></script>

<!-- Academic Editorial Google Fonts CDN -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400&family=STIX+Two+Text:ital,wght@0,400;0,600;0,700;1,400&display=swap" rel="stylesheet">

<style>
/* ========================================================
   CSS DESIGN SYSTEM: STYLE 1 — ACADEMIC EDITORIAL
   Cambridge / Nature Journal Aesthetic (60-30-10 Rule)
   ======================================================== */
:root {
  /* 60% DOMINANT (Canvas & Backgrounds) */
  --canvas: #fcfbf9;             /* Warm Archival Ivory */
  --panel: #ffffff;              /* Pure Journal White */
  --panel-alt: #f7f5f0;          /* Eggshell Inset */
  
  /* 30% STRUCTURAL (Text, Grids & Borders) */
  --text-main: #14171a;          /* Archival Ink Black */
  --text-muted: #4a5157;         /* Deep Charcoal */
  --text-subtle: #7a8288;        /* Editorial Slate Gray */
  --line: #e3dfd7;               /* Hairline Grid Border 1px */
  --line-light: #ece9e2;         /* Subtle Inner Divider */
  --line-strong: #9c9488;        /* Structural Header Line */
  
  /* 10% ACCENT (Highlights & Primary Action) */
  --accent: #8b1e1e;             /* Oxford Academic Crimson */
  --accent-hover: #721818;       /* Deep Crimson Hover */
  --accent-light: #fae8e8;       /* Crimson Tint Badge */
  --primary: #1e3a8a;            /* Cambridge Deep Navy */
  --success: #1e6b43;            /* Academic Verification Green */
  --success-bg: #ecfdf5;
  --warn: #b45309;
  --warn-bg: #fffbeb;

  /* TYPOGRAPHY TOKENS */
  --font-display: 'STIX Two Text', 'Cinzel', serif;
  --font-body: 'Newsreader', 'STIX Two Text', serif;
  --font-ui: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  --font-report: 'Times New Roman', 'STIX Two Text', serif;

  /* ELEVATION & GEOMETRY (Sharp Academic Corners) */
  --radius-sm: 2px;
  --radius: 3px;
  --radius-lg: 4px;
  --shadow-sm: 0 1px 3px rgba(20,23,26,0.04);
  --shadow-paper: 0 4px 16px rgba(20,23,26,0.06);
}

[data-theme="dark"] {
  --canvas: #0c0f14;
  --panel: #13171f;
  --panel-alt: #1a202c;
  --text-main: #f1f5f9;
  --text-muted: #cbd5e1;
  --text-subtle: #94a3b8;
  --line: #2d3748;
  --line-light: #1f2735;
  --line-strong: #4a5568;
  --accent: #e05252;
  --accent-hover: #ef6b6b;
  --accent-light: #3b1818;
  --primary: #60a5fa;
  --success: #34d399;
  --success-bg: #064e3b;
  --shadow-paper: 0 4px 16px rgba(0,0,0,0.5);
}

* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: var(--canvas);
  color: var(--text-main);
  font-family: var(--font-body);
  font-size: 15px;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}

/* TOP HEADER & NAVBAR */
header.app-header {
  background: var(--panel);
  border-bottom: 2px solid var(--line-strong);
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: var(--shadow-sm);
}
.header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 28px;
  border-bottom: 1px solid var(--line-light);
}
.brand-group {
  display: flex;
  align-items: center;
  gap: 12px;
}
.brand-monogram {
  width: 38px;
  height: 38px;
  background: var(--primary);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 17px;
  box-shadow: 0 2px 4px rgba(30,58,138,0.2);
}
.brand-title h1 {
  font-family: var(--font-display);
  font-size: 19px;
  font-weight: 700;
  letter-spacing: -0.2px;
  color: var(--text-main);
  display: flex;
  align-items: center;
  gap: 8px;
}
.badge-edition {
  font-family: var(--font-ui);
  font-size: 10px;
  font-weight: 700;
  background: var(--accent-light);
  color: var(--accent);
  padding: 2px 8px;
  border-radius: 2px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.brand-title p {
  font-family: var(--font-ui);
  font-size: 11px;
  color: var(--text-subtle);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
.status-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: var(--panel-alt);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  font-family: var(--font-ui);
  font-size: 11px;
  color: var(--text-muted);
}
.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--success);
}
.btn-icon {
  background: var(--panel-alt);
  border: 1px solid var(--line);
  color: var(--text-main);
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
}
.btn-icon:hover {
  background: var(--line);
}

/* NAVIGATION TABS */
nav.app-nav {
  display: flex;
  padding: 0 28px;
  background: var(--panel-alt);
  border-bottom: 1px solid var(--line);
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
.nav-tab {
  padding: 12px 20px;
  font-family: var(--font-ui);
  font-size: 13px;
  font-weight: 600;
  color: var(--text-muted);
  background: transparent;
  border: none;
  border-bottom: 3px solid transparent;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  transition: all 0.15s ease;
}
.nav-tab:hover {
  color: var(--accent);
  background: var(--panel);
}
.nav-tab.active {
  color: var(--accent);
  background: var(--panel);
  border-bottom-color: var(--accent);
}
.nav-tab span.badge {
  background: var(--line);
  color: var(--text-main);
  font-size: 10px;
  padding: 1px 6px;
  border-radius: 2px;
}

/* MAIN LAYOUT WRAPPERS */
main.app-main {
  max-width: 1400px;
  margin: 0 auto;
  padding: 24px;
}
.tab-content {
  display: none;
}
.tab-content.active {
  display: block;
  animation: fadeIn 0.2s ease-in-out;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(3px); }
  to { opacity: 1; transform: translateY(0); }
}

/* BUTTONS & CONTROLS */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--font-ui);
  font-size: 12px;
  font-weight: 600;
  padding: 8px 16px;
  border-radius: var(--radius);
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}
.btn-primary {
  background: var(--accent);
  color: #fff;
  border-color: var(--accent);
  box-shadow: 0 1px 3px rgba(139,30,30,0.25);
}
.btn-primary:hover {
  background: var(--accent-hover);
}
.btn-secondary {
  background: var(--panel);
  color: var(--text-main);
  border-color: var(--line);
}
.btn-secondary:hover {
  background: var(--panel-alt);
}
.btn-sm {
  padding: 4px 10px;
  font-size: 11px;
}

/* CARDS & PANELS */
.card {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 22px;
  box-shadow: var(--shadow-sm);
  margin-bottom: 20px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--line-light);
}
.card-title {
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 700;
  color: var(--text-main);
  display: flex;
  align-items: center;
  gap: 8px;
}
.card-subtitle {
  font-family: var(--font-ui);
  font-size: 11px;
  color: var(--text-subtle);
  margin-top: 2px;
}

/* GRID SYSTEMS */
.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.grid-sidebar {
  display: grid;
  grid-template-columns: 380px 1fr;
  gap: 24px;
}
@media (max-width: 1024px) {
  .grid-2, .grid-sidebar {
    grid-template-columns: 1fr;
  }
}

/* FORM ELEMENTS */
.form-group {
  margin-bottom: 14px;
}
label.form-label {
  display: block;
  font-family: var(--font-ui);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  margin-bottom: 5px;
}
label.form-label span.unit {
  font-weight: normal;
  color: var(--text-subtle);
  margin-left: 4px;
}
input[type="text"], input[type="number"], select {
  width: 100%;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text-main);
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  padding: 7px 10px;
  outline: none;
  transition: border-color 0.15s ease;
}
input[type="text"]:focus, input[type="number"]:focus, select:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-light);
}
.input-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 10px;
}
.chk-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 8px;
  cursor: pointer;
  font-family: var(--font-ui);
  font-size: 12px;
}
.chk-row input[type="checkbox"] {
  margin-top: 2px;
}
.chk-label small {
  display: block;
  color: var(--text-subtle);
  font-size: 11px;
}

/* HERO SECTION (TAB 1) */
.academic-hero {
  background: linear-gradient(135deg, rgba(139,30,30,0.04), rgba(30,58,138,0.03));
  border: 1px solid var(--line);
  border-left: 4px solid var(--accent);
  border-radius: var(--radius);
  padding: 32px 36px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
}
.hero-content h2 {
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.3px;
  color: var(--text-main);
  margin-bottom: 8px;
}
.hero-content p {
  font-size: 14px;
  color: var(--text-muted);
  max-width: 740px;
  line-height: 1.6;
  margin-bottom: 18px;
}
.hero-badges {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.hero-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-ui);
  font-size: 11px;
  color: var(--text-subtle);
  background: var(--panel);
  border: 1px solid var(--line);
  padding: 3px 10px;
  border-radius: var(--radius-sm);
}

/* DROP ZONE */
.drop-zone {
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius);
  padding: 24px;
  text-align: center;
  background: var(--panel-alt);
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;
}
.drop-zone:hover {
  border-color: var(--accent);
  background: var(--accent-light);
}
.drop-zone input[type="file"] {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  opacity: 0;
  cursor: pointer;
}

/* GAUGES LIST */
.gauges-list {
  max-height: 280px;
  overflow-y: auto;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  padding: 6px;
  background: var(--panel-alt);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.gauge-item {
  display: grid;
  grid-template-columns: 24px 1fr 90px;
  align-items: center;
  gap: 8px;
  background: var(--panel);
  border: 1px solid var(--line-light);
  border-radius: var(--radius-sm);
  padding: 4px 8px;
  font-family: var(--font-ui);
  font-size: 12px;
}
.gauge-item.disabled {
  opacity: 0.5;
  background: var(--panel-alt);
}
.gauge-item input[type="number"] {
  padding: 3px 6px;
  font-size: 11px;
}

/* CHIPS */
.chips-bar {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.stat-chip {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  padding: 6px 12px;
  display: flex;
  flex-direction: column;
  min-width: 105px;
}
.stat-chip small {
  font-family: var(--font-ui);
  font-size: 10px;
  color: var(--text-subtle);
  text-transform: uppercase;
  font-weight: 600;
}
.stat-chip strong {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--text-main);
}

/* PLOTS */
.plot-box {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 12px;
  min-height: 380px;
}
.plot-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

/* DATA TABLES */
.table-responsive-wrapper {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  margin-bottom: 12px;
}
.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
.data-table th, .data-table td {
  border: 1px solid var(--line);
  padding: 6px 10px;
  text-align: left;
}
.data-table th {
  background: var(--panel-alt);
  font-family: var(--font-ui);
  font-weight: 600;
  color: var(--text-main);
}
.data-table tr:hover td {
  background: rgba(139,30,30,0.02);
}

/* TAB 4: CALCULATION REPORT (ACADEMIC PUBLICATION STYLE) */
.report-toolbar {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 12px 20px;
  margin-bottom: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  box-shadow: var(--shadow-sm);
}
.report-paper {
  background: #ffffff;
  color: #111827;
  font-family: var(--font-report);
  font-size: 11pt;
  line-height: 1.6;
  max-width: 900px;
  margin: 0 auto;
  padding: 50px 60px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-paper);
}
[data-theme="dark"] .report-paper {
  background: #ffffff;
  color: #111827; /* Strict white paper for academic reading */
}

.rep-header {
  text-align: center;
  border-bottom: 2px solid #111827;
  padding-bottom: 18px;
  margin-bottom: 24px;
}
.rep-header h1 {
  font-family: var(--font-report);
  font-size: 17pt;
  font-weight: bold;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  margin-bottom: 4px;
  color: #000;
}
.rep-header h2 {
  font-family: var(--font-report);
  font-size: 11.5pt;
  font-weight: normal;
  font-style: italic;
  color: #374151;
  margin-bottom: 12px;
}
.rep-meta-box {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 24px;
  font-size: 9.5pt;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  padding: 10px 14px;
  text-align: left;
}
.rep-meta-box p {
  margin: 0;
}

.rep-sec {
  margin-bottom: 26px;
}
.rep-sec h3 {
  font-family: var(--font-report);
  font-size: 12.5pt;
  font-weight: bold;
  color: #000;
  border-bottom: 1px solid #9ca3af;
  padding-bottom: 4px;
  margin-bottom: 12px;
}
.rep-sec p {
  margin-bottom: 8px;
  text-align: justify;
}

.eq-block {
  margin: 12px 0;
  padding: 8px 16px;
  background: #fafafa;
  border: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.eq-math {
  flex: 1;
  text-align: center;
  font-size: 12pt;
}
.eq-num {
  font-size: 10pt;
  font-family: var(--font-report);
  color: #4b5563;
  margin-left: 12px;
}

.rep-table {
  width: 100%;
  border-collapse: collapse;
  margin: 14px 0;
  font-size: 9.5pt;
}
.rep-table th, .rep-table td {
  border: 1px solid #4b5563;
  padding: 5px 8px;
  text-align: center;
}
.rep-table th {
  background: #f3f4f6;
  font-weight: bold;
  color: #000;
}

/* ORIGINLAB EXPORT HUB */
.origin-hub {
  background: linear-gradient(135deg, rgba(30,58,138,0.05), rgba(139,30,30,0.03));
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  padding: 18px 20px;
  margin-top: 20px;
}
.origin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.origin-badge {
  font-family: var(--font-ui);
  font-size: 10px;
  font-weight: 700;
  color: #fff;
  background: var(--primary);
  padding: 2px 7px;
  border-radius: var(--radius-sm);
}

/* PRINT MEDIA QUERY FOR PUBLICATION A4 */
@media print {
  body {
    background: #fff !important;
    color: #000 !important;
    font-size: 11pt !important;
  }
  header.app-header, nav.app-nav, .report-toolbar, .no-print, .btn, .chips-bar {
    display: none !important;
  }
  main.app-main {
    max-width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
  }
  .tab-content {
    display: none !important;
  }
  #tab-report {
    display: block !important;
  }
  .report-paper {
    box-shadow: none !important;
    border: none !important;
    padding: 0 !important;
    max-width: 100% !important;
  }
  @page {
    size: A4 portrait;
    margin: 20mm 15mm 20mm 15mm;
  }
  .page-break {
    page-break-before: always;
  }
}
</style>
</head>
<body>

<header class="app-header">
  <div class="header-top">
    <div class="brand-group">
      <div class="brand-monogram">PY</div>
      <div class="brand-title">
        <h1>P-Y Curve Pro <span class="badge-edition">Academic Edition</span></h1>
        <p>Bi-Directional Lateral Pile Mechanics &amp; Nonlinear P-Y Synthesis Platform</p>
      </div>
    </div>
    <div class="header-actions">
      <div class="status-pill">
        <div class="status-dot"></div>
        <span id="headerFileStatus">TR-All-YX-X0.0MLR.xlsx (TS-ALL)</span>
      </div>
      <button class="btn-icon" id="btnTheme" title="สลับ Dark / Light mode">🌓</button>
    </div>
  </div>

  <nav class="app-nav" role="tablist">
    <button type="button" class="nav-tab active" data-tab="tab-data">
      <span>1. ข้อมูลนำเข้า &amp; Setup</span>
    </button>
    <button type="button" class="nav-tab" data-tab="tab-mechanics">
      <span>2. พฤติกรรมเสา &amp; Mechanics</span>
    </button>
    <button type="button" class="nav-tab" data-tab="tab-py">
      <span>3. กราฟ P-Y &amp; OriginLab Hub</span>
      <span class="badge">Export</span>
    </button>
    <button type="button" class="nav-tab" data-tab="tab-report">
      <span>4. รายงานวิธีคำนวณละเอียด (A4)</span>
      <span class="badge">Publication</span>
    </button>
  </nav>
</header>

<main class="app-main">

  <!-- ==================== TAB 1: DATA INGESTION & SETUP ==================== -->
  <section id="tab-data" class="tab-content active">
    
    <div class="academic-hero">
      <div class="hero-content">
        <h2>Bi-Directional Lateral Pile Mechanics &amp; P-Y Research Platform</h2>
        <p>
          ระบบวิเคราะห์และสกัดเส้น P-Y Curve สำหรับงานวิจัยและวิทยานิพนธ์ระดับปริญญาโท-เอก ประมวลผลจากสัญญาณ Strain Gauge ในเสาเข็มจำลอง 
          ตามหลักกลศาสตร์ Euler-Bernoulli Beam บนฐานยืดหยุ่น ($E_p = 65\\text{ GPa}, I_p = 2.536\\times 10^{-8}\\text{ m}^4$) พร้อมสร้าง Technical Calculation Report มาตรฐานการตีพิมพ์สากล
        </p>
        <div class="hero-badges">
          <div class="hero-badge">🏛️ PhD Dissertation KMUTT 2025</div>
          <div class="hero-badge">📐 Euler–Bernoulli Beam Mechanics</div>
          <div class="hero-badge">📊 OriginLab Native 3-Header CSV</div>
          <div class="hero-badge">📄 Journal Publication Print-Ready A4</div>
        </div>
      </div>
      <div class="hero-cta" style="display:flex;flex-direction:column;gap:10px;">
        <button type="button" class="btn btn-primary" id="btnReloadDemo">⚡ โหลดข้อมูลทดสอบตัวอย่าง (MLR 0.00)</button>
        <button type="button" class="btn btn-secondary" id="btnGoAnalysis">ไปยังการวิเคราะห์พฤติกรรมเสา ➔</button>
      </div>
    </div>

    <div class="grid-2">
      <!-- Data Upload Card -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">📁 ไฟล์ผลการทดสอบ (Experimental Data File)</div>
            <div class="card-subtitle">รองรับไฟล์ Excel (.xlsx, .xls) หรือ CSV จาก Data Logger</div>
          </div>
        </div>

        <div class="drop-zone" id="dropZone">
          <div style="font-size:26px;margin-bottom:6px">📥</div>
          <strong style="font-family:var(--font-ui);font-size:13px">คลิกเพื่อเลือกไฟล์ หรือ ลากไฟล์มาวางที่นี่</strong>
          <p style="font-family:var(--font-ui);font-size:11px;color:var(--text-subtle);margin-top:3px">.xlsx · .xls · .csv (จากเครื่องบันทึกข้อมูลการทดสอบ)</p>
          <input type="file" id="fileInput" accept=".csv,.txt,.xlsx,.xls,.xlsm">
        </div>

        <div id="fileInfoBox" style="margin-top:14px;font-family:var(--font-ui);font-size:12px;color:var(--text-muted)"></div>

        <div class="form-group" id="sheetWrap" style="margin-top:12px" hidden>
          <label class="form-label">เลือก Sheet งานวิจัย</label>
          <select id="sheetSelect"></select>
        </div>
      </div>

      <!-- Channel & Direction Mapping Card -->
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">🧭 ทิศทางและช่องสัญญาณ (Channel Mapping)</div>
            <div class="card-subtitle">จับคู่ Load Cell, LVDT และชุด Strain Gauge</div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">ทิศทางการให้แรงด้านข้าง (Loading Direction)</label>
          <div style="display:flex;gap:10px">
            <label style="flex:1;display:flex;align-items:center;gap:6px;background:var(--panel-alt);padding:8px 12px;border-radius:var(--radius-sm);border:1px solid var(--line);cursor:pointer;font-family:var(--font-ui);font-size:12px">
              <input type="radio" name="uiDir" id="dirNS" value="NS" checked>
              <strong>ทิศ N-S (Y-direction)</strong>
            </label>
            <label style="flex:1;display:flex;align-items:center;gap:6px;background:var(--panel-alt);padding:8px 12px;border-radius:var(--radius-sm);border:1px solid var(--line);cursor:pointer;font-family:var(--font-ui);font-size:12px">
              <input type="radio" name="uiDir" id="dirEW" value="EW">
              <strong>ทิศ E-W (X-direction)</strong>
            </label>
          </div>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">แรงที่หัวเสา <span class="unit">F (N)</span></label>
            <select id="colF"></select>
          </div>
          <div class="form-group">
            <label class="form-label">การเคลื่อนตัวหัวเสา <span class="unit">yh (mm)</span></label>
            <select id="colY"></select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">ชุด Strain Gauge ที่วิเคราะห์</label>
          <select id="grpSelect"></select>
        </div>

        <!-- Strain gauge list with quick offset buttons -->
        <div style="margin-top:12px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <label class="form-label" style="margin:0">ตำแหน่งความลึกของ Gauge แต่ละระดับ (m)</label>
            <div style="display:flex;gap:4px">
              <button type="button" class="btn btn-secondary btn-sm" id="btnShiftDepth" title="หักระยะหัวเสาเหนือดิน 0.05m ตามสคริปต์ MATLAB Appendix A">หักเหนือดิน -0.05m</button>
              <button type="button" class="btn btn-secondary btn-sm" id="btnResetDepth">รีเซ็ตเดิม</button>
            </div>
          </div>
          <div class="gauges-list" id="gaugesBox"></div>
          <p style="font-family:var(--font-ui);font-size:11px;color:var(--text-subtle);margin-top:6px">
            💡 <strong>คำแนะนำเชิงวิจัย:</strong> สคริปต์ MATLAB ในวิทยานิพนธ์ (Appendix A) ใช้คำสั่ง <code>x = [...] - 0.05</code> เพื่อแปลงตำแหน่งให้เริ่มจากผิวดิน $z=0.00\\text{ m}$ ถึงปลายเสา $0.90\\text{ m}$
          </p>
        </div>

      </div>
    </div>
  </section>

  <!-- ==================== TAB 2: PILE MECHANICS & MODEL TUNING ==================== -->
  <section id="tab-mechanics" class="tab-content">
    <div class="grid-sidebar">
      
      <!-- Control Sidebar -->
      <aside>
        
        <!-- Pile Properties Card -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">⚙️ คุณสมบัติเสาเข็มและวัสดุ (Pile Properties)</div>
          </div>

          <div class="input-row">
            <div class="form-group">
              <label class="form-label">E <span class="unit">GPa</span></label>
              <input type="number" id="inpE" step="any" value="65">
            </div>
            <div class="form-group">
              <label class="form-label">I <span class="unit">m⁴</span></label>
              <input type="number" id="inpI" step="any" value="2.536e-8">
            </div>
          </div>

          <div class="input-row">
            <div class="form-group">
              <label class="form-label">CF N-S <span class="unit">N·m/µε</span></label>
              <input type="number" id="inpCFNS" step="any" value="0.07353">
            </div>
            <div class="form-group">
              <label class="form-label">CF E-W <span class="unit">N·m/µε</span></label>
              <input type="number" id="inpCFEW" step="any" value="0.07196">
            </div>
          </div>

          <div class="input-row">
            <div class="form-group">
              <label class="form-label">D นอก <span class="unit">m</span></label>
              <input type="number" id="inpD" step="any" value="0.0305">
            </div>
            <div class="form-group">
              <label class="form-label">ความยาวฝัง L <span class="unit">m</span></label>
              <input type="number" id="inpL" step="any" value="0.90">
            </div>
          </div>

          <details style="font-family:var(--font-ui);font-size:12px;margin-top:6px;cursor:pointer">
            <summary style="color:var(--accent);font-weight:600">ช่วยคำนวณ I หรือ CF จากหน้าตัดท่อ</summary>
            <div style="background:var(--panel-alt);padding:10px;border-radius:var(--radius-sm);margin-top:6px;border:1px solid var(--line-light)">
              <div class="input-row">
                <div class="form-group">
                  <label class="form-label">ความหนา t <span class="unit">m</span></label>
                  <input type="number" id="inpt" step="any" value="0.0031">
                </div>
              </div>
              <div style="display:flex;gap:6px;margin-top:6px">
                <button type="button" class="btn btn-secondary btn-sm" id="btnCalcI">คำนวณ I</button>
                <button type="button" class="btn btn-secondary btn-sm" id="btnCalcCF">คำนวณ CF</button>
              </div>
            </div>
          </details>
        </div>

        <!-- Method & Boundary Conditions Card -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">📐 แบบจำลองและ Boundary Conditions</div>
          </div>

          <div class="form-group">
            <label class="form-label">วิธี Fit สมการโมเมนต์ M(z)</label>
            <select id="selMethod">
              <option value="poly" selected>Polynomial (Least Squares ดีกรี 5) — เสถียรที่สุด</option>
              <option value="cub">Cubic Spline (ผ่านทุกจุด gauge)</option>
              <option value="lin">Linear B-Spline</option>
            </select>
          </div>

          <div class="form-group" id="wrapDeg">
            <label class="form-label">ดีกรีพหุนาม (Degree)</label>
            <input type="number" id="inpDeg" min="2" max="8" value="5">
          </div>

          <div class="form-group">
            <label class="form-label">ระยะแรงเยื้องศูนย์เหนือดิน e <span class="unit">m</span></label>
            <input type="number" id="inpe" step="any" value="0.035">
          </div>

          <div class="form-group">
            <label class="form-label">เงื่อนไขขอบเขตที่ผิวดิน (z = 0)</label>
            <label class="chk-row">
              <input type="checkbox" id="chkBcM" checked>
              <span class="chk-label"><strong>M(0) = F·e</strong> <small>โมเมนต์ผิวดินจากแรงเยื้องศูนย์</small></span>
            </label>
            <label class="chk-row">
              <input type="checkbox" id="chkBcV" checked>
              <span class="chk-label"><strong>V(0) = F</strong> <small>แรงเฉือนผิวดินเท่ากับแรงหัวเสา</small></span>
            </label>
            <label class="chk-row">
              <input type="checkbox" id="chkBcP" checked>
              <span class="chk-label"><strong>p(0) = 0</strong> <small>แรงต้านดินที่ผิวดินทรายเท่ากับศูนย์</small></span>
            </label>
          </div>

          <div class="input-row">
            <div class="form-group">
              <label class="form-label">ระดับ LVDT hL <span class="unit">m</span></label>
              <input type="number" id="inphL" step="any" value="0.035">
            </div>
            <div class="form-group">
              <label class="form-label">จุดหมุน z0 (y=0) <span class="unit">m</span></label>
              <input type="number" id="inpz0" step="any" value="0.90">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">ระดับแรงที่แสดงในกราฟ (N)</label>
            <input type="text" id="inpForces" value="100, 200, 300, 400, 500">
          </div>

          <button type="button" class="btn btn-primary" id="btnRunAnalysis" style="width:100%;margin-top:6px">⚡ คำนวณผลใหม่ (Recalculate)</button>
        </div>

      </aside>

      <!-- Main Results Display Area -->
      <section>
        <!-- Status chips -->
        <div class="chips-bar" id="statusChipsBox"></div>

        <!-- Load vs Deflection Plot -->
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">📊 ความสัมพันธ์ระหว่างแรง–การเคลื่อนตัวที่หัวเสา (Lateral Load vs Deflection)</div>
              <div class="card-subtitle">จุดมาร์กเกอร์แสดงระดับแรงที่เลือกศึกษา (Fy,ult ≈ 0.44 kN ที่ yh ≈ 10 mm)</div>
            </div>
          </div>
          <div id="plotLoadDisp" class="plot-box"></div>
        </div>

        <!-- 4 Subplots: M(z), V(z), p(z), y(z) -->
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">📈 พฤติกรรมตามความลึกเสาเข็ม (Depth Profiles of M, V, p, y)</div>
              <div class="card-subtitle">เปรียบเทียบพฤติกรรมโครงสร้างและปฏิกิริยาของดินตามระดับความลึก z (m)</div>
            </div>
          </div>
          <div class="plot-grid">
            <div id="plotMoment" class="plot-box" style="min-height:420px"></div>
            <div id="plotShear" class="plot-box" style="min-height:420px"></div>
            <div id="plotSoil" class="plot-box" style="min-height:420px"></div>
            <div id="plotDefl" class="plot-box" style="min-height:420px"></div>
          </div>
        </div>

      </section>

    </div>
  </section>

  <!-- ==================== TAB 3: P-Y CURVES & ORIGINLAB EXPORT ==================== -->
  <section id="tab-py" class="tab-content">
    
    <div class="grid-sidebar">
      
      <!-- P-Y Settings Sidebar -->
      <aside>
        <div class="card">
          <div class="card-header">
            <div class="card-title">🎯 กำหนดความลึกของ P-Y Curve</div>
          </div>

          <div class="form-group">
            <label class="form-label">ระดับความลึกที่ต้องการสกัด p-y (m)</label>
            <input type="text" id="inpPyDepths" value="0.05, 0.10, 0.20, 0.30, 0.40, 0.50">
            <small style="font-family:var(--font-ui);color:var(--text-subtle)">คั่นด้วยจุลภาค เช่น 0.05, 0.10, 0.20</small>
          </div>

          <div class="form-group">
            <label class="form-label">จำนวน Load Steps ในการสกัดเส้น</label>
            <input type="number" id="inpNSteps" value="30" min="5" max="100">
          </div>

          <div class="form-group">
            <label class="form-label">รูปแบบสมการ Non-linear ดิน</label>
            <p style="font-size:12px;color:var(--text-muted)">
              • <strong>Hyperbolic (Kondner):</strong> $p = \\frac{y}{a + b\\cdot y}$<br>
              • <strong>Power Law:</strong> $p = A\\cdot y^n$
            </p>
          </div>

          <button type="button" class="btn btn-primary" id="btnUpdatePy" style="width:100%">อัปเดตกราฟ P-Y</button>
        </div>

        <!-- Dedicated OriginLab Export Center -->
        <div class="origin-hub">
          <div class="origin-header">
            <strong style="font-family:var(--font-ui);color:var(--text-main);font-size:13px">📊 OriginLab Native Export</strong>
            <span class="origin-badge">Origin 2018–2024</span>
          </div>
          <p style="font-family:var(--font-ui);font-size:11px;color:var(--text-muted);margin-bottom:12px">
            ส่งออกไฟล์ CSV โครงสร้าง 3 บรรทัดส่วนหัว (Long Name, Units, Comments) นำไปลากวางในเวิร์กชีต OriginLab ได้ทันที ไม่ต้องตั้งชื่อแกนใหม่
          </p>
          <div style="display:flex;flex-direction:column;gap:8px">
            <button type="button" class="btn btn-secondary btn-sm" id="btnExpOriginProfiles" style="text-align:left;justify-content:flex-start">
              📥 1. Export Profiles (z, M, V, p, y)
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="btnExpOriginPY" style="text-align:left;justify-content:flex-start">
              📥 2. Export P-Y Curves (y vs p per depth)
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="btnExpOriginParams" style="text-align:left;justify-content:flex-start">
              📥 3. Export Soil Parameters (k_ini, pu, R²)
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="btnCopyLatexEqs" style="text-align:left;justify-content:flex-start">
              📋 4. คัดลอกสมการ LaTeX ลง Paper
            </button>
          </div>
        </div>

      </aside>

      <!-- P-Y Curve Plots & Parameters Table -->
      <section>
        
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">📈 กราฟความสัมพันธ์ของแรงต้านดินกับระยะการโก่งตัว (P-Y Curves)</div>
              <div class="card-subtitle">จุด = ข้อมูลจากการทดสอบ · เส้นประ = Non-linear Hyperbolic Fit ($k_{ini} = 1/a, p_u = 1/b$)</div>
            </div>
          </div>
          <div id="plotPyCurves" class="plot-box" style="min-height:480px"></div>
        </div>

        <!-- Parameters Table -->
        <div class="card">
          <div class="card-header">
            <div>
              <div class="card-title">📋 สรุปพารามิเตอร์แบบจำลองดิน (Soil Spring Parameters)</div>
              <div class="card-subtitle">ค่าความชันเริ่มต้น ($k_{\\text{ini}}$) และแรงต้านประลัยสูงสุด ($p_u$) ในแต่ละระดับความลึก</div>
            </div>
          </div>
          <div class="table-responsive-wrapper">
            <table class="data-table" id="tablePyParams">
              <thead>
                <tr>
                  <th>ความลึก z (m)</th>
                  <th>k_ini (kN/m/mm)</th>
                  <th>pu (kN/m)</th>
                  <th>Hyperbolic R²</th>
                  <th>Power A</th>
                  <th>Power n</th>
                  <th>Power R²</th>
                  <th>สมการ p-y</th>
                </tr>
              </thead>
              <tbody>
                <tr><td colspan="8" style="text-align:center">กำลังประมวลผล...</td></tr>
              </tbody>
            </table>
          </div>
        </div>

      </section>

    </div>

  </section>

  <!-- ==================== TAB 4: COMPREHENSIVE CALCULATION REPORT (A4) ==================== -->
  <section id="tab-report" class="tab-content">
    
    <div class="report-toolbar no-print">
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
        <label style="font-family:var(--font-ui);font-weight:600;font-size:12px">เลือกระดับแรงที่ต้องการแสดงวิธีทำละเอียด:</label>
        <select id="selReportForce" style="width:260px;padding:6px 10px"></select>
      </div>
      <div style="display:flex;gap:10px">
        <button type="button" class="btn btn-secondary" id="btnCopyReportLatex">📋 คัดลอกสมการ LaTeX</button>
        <button type="button" class="btn btn-primary" id="btnPrintReport">🖨️ พิมพ์รายงาน / Export to PDF (A4)</button>
      </div>
    </div>

    <!-- Printable A4 Academic Paper -->
    <div class="report-paper" id="paperContainer">
      <div id="reportContentDynamic">
        <!-- Generated by JavaScript with KaTeX equations and full step-by-step substitutions -->
      </div>
    </div>

  </section>

</main>

<!-- Embedded Demo Data Script -->
<script type="text/plain" id="sample">
""" + sample_csv + """
</script>

<script>
// ==================== STATE MANAGEMENT ====================
const S = {
  wb: null,
  fileName: 'TR-All-YX-X0.0MLR.xlsx',
  sheetName: 'TS-ALL',
  isSample: true,
  cols: [],
  nrows: 0,
  groups: [],
  map: { NS: null, EW: null },
  results: null,
  activeTab: 'tab-data',
  selectedReportStepIdx: null
};

const $ = id => document.getElementById(id);
const num = v => { const x = parseFloat(v); return isFinite(x) ? x : 0; };
const fmt = (x, d=3) => isFinite(x) ? Number(x).toFixed(d) : '—';
const sig = (x, s=4) => isFinite(x) ? Number(x).toPrecision(s) : '—';
const esc = s => String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const dir = () => $('dirNS').checked ? 'NS' : 'EW';

// ==================== NUMERICAL SOLVER & POLYNOMIAL FITTING ====================
function solve(A, b) {
  const n = b.length;
  const M = A.map((r, i) => r.concat([b[i]]));
  for (let i = 0; i < n; i++) {
    let max = i;
    for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[max][i])) max = k;
    if (Math.abs(M[max][i]) < 1e-15) return null;
    [M[i], M[max]] = [M[max], M[i]];
    const pivot = M[i][i];
    for (let j = i; j <= n; j++) M[i][j] /= pivot;
    for (let k = 0; k < n; k++) {
      if (k !== i) {
        const f = M[k][i];
        for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j];
      }
    }
  }
  return M.map(r => r[n]);
}

function fitM(z, M, deg, cons) {
  const n = deg + 1, m = cons.length, N = n + m;
  const K = Array.from({length: N}, () => new Array(N).fill(0)), r = new Array(N).fill(0);
  for (let t = 0; t < z.length; t++) {
    const pw = [1];
    for (let i = 1; i < n; i++) pw[i] = pw[i-1] * z[t];
    for (let i = 0; i < n; i++) {
      r[i] += 2 * pw[i] * M[t];
      for (let j = 0; j < n; j++) K[i][j] += 2 * pw[i] * pw[j];
    }
  }
  cons.forEach((c, q) => {
    for (let j = 0; j < n; j++) {
      K[n + q][j] = c.row[j] || 0;
      K[j][n + q] = c.row[j] || 0;
    }
    r[n + q] = c.val;
  });
  const x = solve(K, r);
  return x ? x.slice(0, n) : null;
}

const der = a => a.slice(1).map((c, i) => c * (i + 1));
const pv = (a, z) => a.reduce((sum, c, i) => sum + c * Math.pow(z, i), 0);

// ==================== DOUBLE INTEGRATION & DEFLECTION ====================
function deflGen(J, a0, a1, EI, e, h, yh, z0) {
  const hh = Math.min(h, e);
  let c = (a0 * hh * hh / 2 - a1 * hh * hh * hh / 6) / EI;
  if (h > e) c += -(h - e) * (-a0 * e + a1 * e * e / 2) / EI;
  const det = z0 + h;
  const T0 = (-J(z0) - (yh - c)) / det;
  const Y0 = yh - c + T0 * h;
  const yAt = z => {
    if (z >= 0) return Y0 + T0 * z + J(z);
    if (z >= -e) return Y0 + T0 * z + (a0 * z * z / 2 + a1 * z * z * z / 6) / EI;
    const ye = Y0 - T0 * e + (a0 * e * e / 2 - a1 * e * e * e / 6) / EI;
    const te = T0 + (-a0 * e + a1 * e * e / 2) / EI;
    return ye + te * (z + e);
  };
  return { Y0, T0, yAt };
}

function deflection(a, EI, e, h, yh, z0) {
  const J = z => {
    let s = 0;
    for (let k = 0; k < a.length; k++) s += a[k] * Math.pow(z, k + 2) / ((k + 1) * (k + 2));
    return s / EI;
  };
  return deflGen(J, a[0], a[1] || 0, EI, e, h, yh, z0);
}

function numJ(Mf, EI, zmax) {
  const N = 1000, dz = zmax / N, I1 = new Float64Array(N + 1), I2 = new Float64Array(N + 1);
  let prev = Mf(0);
  for (let k = 1; k <= N; k++) {
    const m = Mf(k * dz);
    I1[k] = I1[k-1] + (prev + m) * dz / 2;
    I2[k] = I2[k-1] + (I1[k-1] + I1[k]) * dz / 2;
    prev = m;
  }
  return z => {
    if (z <= 0) return 0;
    const u = Math.min(z / dz, N - 1e-9), k = Math.floor(u), t = u - k;
    return (I2[k] + (I2[k+1] - I2[k]) * t) / EI;
  };
}

// ==================== CUBIC & LINEAR SPLINE MODELS ====================
const seg = (zn, z) => { let k = 0; while (k < zn.length - 2 && z > zn[k+1]) k++; return k; };

function cubModel(zn, Mn, o) {
  const n = zn.length, h = [], s = [];
  for (let k = 0; k < n - 1; k++) { h[k] = zn[k+1] - zn[k]; s[k] = (Mn[k+1] - Mn[k]) / h[k]; }
  const A = Array.from({length: n}, () => new Array(n).fill(0)), r = new Array(n).fill(0);
  for (let k = 1; k < n - 1; k++) {
    A[k][k-1] = h[k-1];
    A[k][k] = 2 * (h[k-1] + h[k]);
    A[k][k+1] = h[k];
    r[k] = 6 * (s[k] - s[k-1]);
  }
  if (o.Vtop !== null && o.top0) {
    A[0][0] = 2 * h[0]; A[0][1] = h[0]; r[0] = 6 * (s[0] - o.Vtop);
  } else {
    A[0][0] = 1; r[0] = 0;
  }
  if (o.tip) {
    A[n-1][n-2] = h[n-2]; A[n-1][n-1] = 2 * h[n-2]; r[n-1] = 6 * (0 - s[n-2]);
  } else {
    A[n-1][n-1] = 1; r[n-1] = 0;
  }
  const m = solve(A, r) || new Array(n).fill(0);
  const at = z => {
    const k = seg(zn, z), t = z - zn[k], H = h[k], b = s[k] - H * (2 * m[k] + m[k+1]) / 6, dm = (m[k+1] - m[k]) / H;
    return { M: Mn[k] + b * t + m[k] * t * t / 2 + dm * t * t * t / 6, V: b + m[k] * t + dm * t * t / 2, Mpp: m[k] + dm * t };
  };
  return { M: z => at(z).M, V: z => at(z).V, p: z => -at(z).Mpp, zn, kind: 'cub' };
}

function linModel(zn, Mn, o) {
  const n = zn.length, h = [], s = [];
  for (let k = 0; k < n - 1; k++) { h[k] = zn[k+1] - zn[k]; s[k] = (Mn[k+1] - Mn[k]) / h[k]; }
  const pn = new Array(n);
  for (let k = 1; k < n - 1; k++) pn[k] = -(s[k] - s[k-1]) / ((h[k-1] + h[k]) / 2);
  if (o.p0zero && o.top0) pn[0] = 0;
  else if (o.Vtop !== null && o.top0) pn[0] = -(s[0] - o.Vtop) / (h[0] / 2);
  else pn[0] = n > 2 ? pn[1] : 0;
  if (o.tip) pn[n-1] = -(0 - s[n-2]) / (h[n-2] / 2);
  else pn[n-1] = n > 2 ? pn[n-2] : 0;
  const M = z => { const k = seg(zn, z); return Mn[k] + s[k] * (z - zn[k]); };
  const V = z => s[seg(zn, z)];
  const p = z => {
    if (z <= zn[0]) return pn[0];
    if (z >= zn[n-1]) return pn[n-1];
    const k = seg(zn, z), t = (z - zn[k]) / h[k];
    return pn[k] + (pn[k+1] - pn[k]) * t;
  };
  return { M, V, p, zn, kind: 'lin' };
}

// ==================== P-Y NONLINEAR FITTING ====================
function fitHyp(Y, P) {
  const pts = Y.map((y, i) => [y, P[i]]).filter(([y, q]) => isFinite(y) && isFinite(q) && y > 1e-9 && q > 1e-12);
  if (pts.length < 3) return null;
  const n = pts.length;
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  pts.forEach(([y, q]) => { const t = y / q; sx += y; sy += t; sxx += y * y; sxy += y * t; });
  let b = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1), a = (sy - b * sx) / n;
  if (!(a > 0)) a = Math.max(1e-6, sy / n);
  if (!isFinite(b)) b = 0;
  const sse = (a, b) => pts.reduce((s, [y, q]) => { const d = a + b * y; return s + (d > 0 ? (q - y / d) ** 2 : 1e30); }, 0);
  let cur = sse(a, b), lam = 1e-3;
  for (let it = 0; it < 80; it++) {
    let A11 = 0, A12 = 0, A22 = 0, g1 = 0, g2 = 0;
    pts.forEach(([y, q]) => {
      const d = a + b * y, f = y / d, r = q - f, ja = y / (d * d), jb = y * y / (d * d);
      A11 += ja * ja; A12 += ja * jb; A22 += jb * jb; g1 += ja * r; g2 += jb * r;
    });
    const det = (A11 + lam) * (A22 + lam) - A12 * A12;
    if (det <= 0) { lam *= 10; continue; }
    const da = ((A22 + lam) * g1 - A12 * g2) / det, db = (-A12 * g1 + (A11 + lam) * g2) / det;
    const na = a + da, nb = b + db;
    if (na <= 0) { lam *= 5; continue; }
    const ns = sse(na, nb);
    if (ns < cur) {
      a = na; b = nb; cur = ns; lam /= 3;
      if (Math.abs(da) < 1e-12 * Math.abs(a) && Math.abs(db) < 1e-12 * (Math.abs(b) + 1e-12)) break;
    } else lam *= 5;
  }
  const m = pts.reduce((s, [, q]) => s + q, 0) / n, sst = pts.reduce((s, [, q]) => s + (q - m) ** 2, 0);
  return { a, b, k: 1 / a, pu: b > 0 ? 1 / b : Infinity, R2: sst > 0 ? 1 - cur / sst : NaN, f: y => { const d = a + b * y; return d > 0 ? y / d : NaN; } };
}

function fitPow(Y, P) {
  const pts = Y.map((y, i) => [y, P[i]]).filter(([y, q]) => isFinite(y) && isFinite(q) && y > 1e-9 && q > 1e-12);
  if (pts.length < 3) return null;
  const n = pts.length;
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  pts.forEach(([y, q]) => { const X = Math.log(y), L = Math.log(q); sx += X; sy += L; sxx += X * X; sxy += X * L; });
  const nn = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1), A = Math.exp((sy - nn * sx) / n);
  const m = pts.reduce((s, [, q]) => s + q, 0) / n, sst = pts.reduce((s, [, q]) => s + (q - m) ** 2, 0);
  const sse = pts.reduce((s, [y, q]) => s + (q - A * Math.pow(y, nn)) ** 2, 0);
  return { A, n: nn, R2: sst > 0 ? 1 - sse / sst : NaN, f: y => A * Math.pow(y, nn) };
}

// ==================== EXCEL/CSV PARSER & GUAGE DETECTOR ====================
const depthRe = /(?:[^\d.]|^)(\d+(?:\.\d+)?)\s*(?:m\\b|เมตร|\\b|(?=[_\s-]|$))/gi;

function gaugeInfo(name, isNumHeader) {
  if (isNumHeader) {
    const d = num(name);
    return isFinite(d) && d >= 0 && d < 50 ? { depth: d, dir: '?' } : null;
  }
  const s = String(name);
  if (!/SG|gauge|strain|\bε|µε|ue\b/i.test(s)) return null;
  let m, last = null; depthRe.lastIndex = 0;
  while ((m = depthRe.exec(s))) last = m[1];
  if (last === null) { const t = s.trim().match(/^(\d*\.?\d+)$/); if (t) last = t[1]; }
  if (last === null) return null;
  let d = '?';
  if (/N\s*-?\s*S\b|\bS\s*-?\s*N\b|N-S|S-N/i.test(s)) d = 'NS';
  else if (/E\s*-?\s*W|W\s*-?\s*E/i.test(s)) d = 'EW';
  return { depth: parseFloat(last), dir: d };
}

function parseSheet(rows) {
  rows = rows.filter(r => r);
  let best = 0, bestSc = -1;
  for (let r = 0; r < Math.min(rows.length, 40); r++) {
    const row = rows[r] || []; let sc = 0;
    for (const c of row) { if (typeof c === 'string' && c.trim()) { sc += 1; if (gaugeInfo(c)) sc += 1.5; } }
    if (sc > bestSc + 0.01) { bestSc = sc; best = r; }
  }
  const hdr = rows[best] || [];
  let start = best + 1;
  for (; start < rows.length; start++) {
    const row = rows[start] || [];
    const ne = row.filter(c => c !== null && c !== undefined && c !== '');
    if (!ne.length) continue;
    const first = ne[0], nn = ne.filter(c => typeof c === 'number' || isFinite(parseFloat(c))).length;
    if ((typeof first === 'number' || (typeof first === 'string' && isFinite(parseFloat(first)))) && nn >= ne.length * 0.6) break;
  }
  let end = rows.length;
  while (end > start) {
    const r = rows[end - 1] || [];
    if (r.some(c => typeof c === 'number' || (typeof c === 'string' && isFinite(parseFloat(c))))) break;
    end--;
  }
  const ncol = Math.max(hdr.length, ...(rows.slice(start, Math.min(end, start + 50)).map(r => (r||[]).length)));
  const cols = [];
  for (let c = 0; c < ncol; c++) {
    const name = (hdr[c] !== null && hdr[c] !== undefined && String(hdr[c]).trim()) ? String(hdr[c]).trim() : 'Col_' + (c + 1);
    const vals = new Float64Array(end - start);
    let nz = 0;
    for (let r = start; r < end; r++) {
      const v = rows[r] ? rows[r][c] : null;
      const x = typeof v === 'number' ? v : parseFloat(v);
      const val = isFinite(x) ? x : NaN;
      vals[r - start] = val;
      if (Math.abs(val) > 1e-9) nz++;
    }
    cols.push({ name, vals, nz: nz > 0, g: gaugeInfo(name) });
  }

  // Group strain gauges
  const groups = [];
  ['NS', 'EW', '?'].forEach(d => {
    const items = [];
    cols.forEach((col, idx) => { if (col.g && (d === '?' ? col.g.dir === '?' : col.g.dir === d)) items.push(idx); });
    if (items.length >= 2) {
      items.sort((a, b) => cols[a].g.depth - cols[b].g.depth);
      groups.push({ dir: d, items, label: (d === 'NS' ? 'ทิศ N-S' : d === 'EW' ? 'ทิศ E-W' : 'ระบุทิศไม่ได้') + ' (' + items.length + ' gauges)' });
    }
  });

  return { cols, n: end - start, groups, hdrRow: best + 1, dataRow: start + 1 };
}

function scoreCol(c, kind, d) {
  const n = (c.name || '').toLowerCase();
  let s = 0;
  if (!c.nz) s -= 50;
  if (kind === 'F') {
    if (/load\s*cell|lateral\s*load|\\bload\\b|\\bf\\b/i.test(n)) s += 20;
    if (d === 'NS' && /y|ns|b1/i.test(n)) s += 15;
    if (d === 'EW' && /x|ew|a1/i.test(n)) s += 15;
    if (/lvdt|disp/i.test(n)) s -= 30;
  } else if (kind === 'Y') {
    if (/lvdt|disp|deflection|\\bdis\\b|\\by\\b/i.test(n)) s += 20;
    if (d === 'NS' && /y|ns/i.test(n)) s += 15;
    if (d === 'EW' && /x|ew/i.test(n)) s += 15;
    if (/load\s*cell|\bload\b/i.test(n)) s -= 30;
  }
  return s;
}

function defaultMap(d) {
  const cs = S.cols;
  const pick = k => { let bi = -1, bs = -1e9; cs.forEach((c, i) => { const sc = scoreCol(c, k, d); if (sc > bs) { bs = sc; bi = i; } }); return bi; };
  let gi = S.groups.findIndex(g => g.dir === d);
  if (gi < 0) gi = S.groups.findIndex(g => g.dir === '?');
  if (gi < 0) gi = S.groups.length ? 0 : -1;
  const m = { F: pick('F'), Y: pick('Y'), grp: gi, gauges: {} };
  S.groups.forEach(g => g.items.forEach(k => { m.gauges[k] = { on: cs[k].nz, depth: cs[k].g.depth }; }));
  return m;
}

function loadWorkbook(wb, name, isSample) {
  S.wb = wb; S.fileName = name; S.isSample = isSample;
  $('headerFileStatus').textContent = name;
  const sel = $('sheetSelect'); sel.innerHTML = '';
  let bestName = wb.SheetNames[0], bestCols = -1;
  wb.SheetNames.forEach(n => {
    const o = document.createElement('option'); o.value = o.textContent = n; sel.appendChild(o);
    const ref = wb.Sheets[n]['!ref'];
    if (ref) {
      const r = XLSX.utils.decode_range(ref); const w = r.e.c - r.s.c;
      if (w > bestCols) { bestCols = w; bestName = n; }
    }
  });
  sel.value = bestName;
  $('sheetWrap').hidden = wb.SheetNames.length < 2;
  loadSheet(bestName, true);
}

function loadSheet(name, resetForces) {
  S.sheetName = name;
  const rows = XLSX.utils.sheet_to_json(S.wb.Sheets[name], { header: 1, raw: true, defval: null, blankrows: true });
  const p = parseSheet(rows);
  Object.assign(S, { cols: p.cols, nrows: p.n, groups: p.groups });
  S.map.NS = defaultMap('NS'); S.map.EW = defaultMap('EW');
  $('fileInfoBox').innerHTML = (S.isSample ? '<span style="background:var(--accent-light);color:var(--accent);padding:2px 6px;border-radius:2px;font-weight:600;margin-right:6px">ข้อมูลตัวอย่าง</span>' : '') +
    esc(S.fileName) + ' · ' + p.n.toLocaleString() + ' แถวข้อมูล · ' + S.groups.length + ' ชุด Strain Gauge';
  buildMapUI();
  if (resetForces) autoForces();
  run();
}

function buildGauges() {
  const d = dir(), m = S.map[d], box = $('gaugesBox'); box.innerHTML = '';
  const gr = S.groups[m.grp];
  if (!gr) { box.innerHTML = '<p style="font-family:var(--font-ui);font-size:12px;color:var(--text-subtle);padding:8px">ไม่พบคอลัมน์ Strain Gauge ในชุดนี้</p>'; return; }
  gr.items.forEach(k => {
    const c = S.cols[k], st = m.gauges[k];
    const row = document.createElement('div');
    row.className = 'gauge-item' + (st.on ? '' : ' disabled');
    row.innerHTML = '<input type="checkbox" id="gon' + k + '" ' + (st.on ? 'checked' : '') + '>' +
      '<span title="' + esc(c.name) + '"><strong>' + esc(c.name) + '</strong></span>' +
      '<input type="number" step="any" id="gz' + k + '" value="' + st.depth + '" aria-label="ความลึก (m)">';
    box.appendChild(row);
    row.querySelector('#gon' + k).addEventListener('change', e => {
      st.on = e.target.checked; row.classList.toggle('disabled', !st.on); run();
    });
    row.querySelector('#gz' + k).addEventListener('input', e => {
      st.depth = num(e.target.value); run();
    });
  });
}

function buildMapUI() {
  const d = dir(), m = S.map[d];
  const opt = (sel, val) => {
    sel.innerHTML = '';
    S.cols.forEach((c, i) => {
      if (c.g) return;
      const o = document.createElement('option'); o.value = i; o.textContent = c.name; sel.appendChild(o);
    });
    sel.value = val;
  };
  opt($('colF'), m.F);
  opt($('colY'), m.Y);
  const g = $('grpSelect'); g.innerHTML = '';
  S.groups.forEach((gr, i) => {
    const o = document.createElement('option'); o.value = i; o.textContent = gr.label; g.appendChild(o);
  });
  g.value = m.grp;
  buildGauges();
}

function autoForces() {
  const d = dir(), m = S.map[d], cF = S.cols[m.F];
  if (!cF) return;
  let mx = 0; for (let i = 0; i < cF.vals.length; i++) if (isFinite(cF.vals[i])) mx = Math.max(mx, Math.abs(cF.vals[i]));
  if (mx > 0) {
    const step = mx / 5;
    const rounded = [1, 2, 3, 4, 5].map(k => Math.round(step * k / 10) * 10);
    $('inpForces').value = rounded.join(', ');
  }
}

// ==================== CALCULATION EXECUTION ====================
function getParams() {
  return {
    cfNS: num($('inpCFNS').value),
    cfEW: num($('inpCFEW').value),
    E: num($('inpE').value) * 1e9,
    I: num($('inpI').value),
    D: num($('inpD').value),
    L: num($('inpL').value),
    e: num($('inpe').value),
    bcM: $('chkBcM').checked,
    bcV: $('chkBcV').checked,
    bcP: $('chkBcP').checked,
    hL: num($('inphL').value),
    z0: num($('inpz0').value),
    deg: Math.round(num($('inpDeg').value)),
    method: $('selMethod').value,
    pyz: $('inpPyDepths').value.split(',').map(num).filter(x => isFinite(x) && x > 0),
    nsteps: Math.max(5, Math.min(100, Math.round(num($('inpNSteps').value))))
  };
}

function avgAt(vals, idx, win, zero) {
  let s = 0, c = 0;
  for (let k = -win; k <= win; k++) {
    const j = idx + k;
    if (j >= 0 && j < vals.length && isFinite(vals[j])) { s += vals[j]; c++; }
  }
  return c ? s / c - zero : NaN;
}

function run() {
  const d = dir(), m = S.map[d], p = getParams();
  if (!S.cols.length) return;
  const cF = S.cols[m.F], cY = S.cols[m.Y], gr = S.groups[m.grp];
  if (!cF || !cY || !gr) return;
  const CF = d === 'NS' ? p.cfNS : p.cfEW;
  const EI = p.E * p.I;

  const gs = gr.items.filter(k => m.gauges[k] && m.gauges[k].on).map(k => ({ k, c: S.cols[k], z: m.gauges[k].depth }));
  gs.sort((a, b) => a.z - b.z);
  const zs = gs.map(g => g.z);

  const zF = cF.vals[0] || 0, zY = cY.vals[0] || 0;
  const zG = gs.map(g => g.c.vals[0] || 0);

  const n = cF.vals.length, F = new Float64Array(n), Yv = new Float64Array(n);
  let Fmax = 0, iMax = 0;
  for (let i = 0; i < n; i++) {
    const f = Math.abs(avgAt(cF.vals, i, 1, zF)), y = avgAt(cY.vals, i, 1, zY);
    F[i] = f; Yv[i] = y;
    if (f > Fmax) { Fmax = f; iMax = i; }
  }

  // Detect strain direction sign
  let sSum = 0;
  gs.forEach((g, q) => { sSum += avgAt(g.c.vals, iMax, 2, zG[q]); });
  const s = sSum < 0 ? -1 : 1; // Negative strain means tension; negate to make positive moment

  function step(targetLoad) {
    let bestDist = 1e9, i = -1;
    for (let k = 0; k < n; k++) {
      const d = Math.abs(F[k] - targetLoad);
      if (d < bestDist) { bestDist = d; i = k; }
    }
    if (i < 0) return null;
    const Fi = avgAt(cF.vals, i, 1, zF);
    const yh = (avgAt(cY.vals, i, 1, zY)) / 1000; // in meters
    const Mm = gs.map((g, q) => s * CF * avgAt(g.c.vals, i, 1, zG[q]));
    const base = { targetLoad, i, F: Fi, yh, zm: zs, Mm, method: p.method };

    if (p.method === 'poly') {
      const deg = p.deg;
      const cons = [];
      if (p.bcM) cons.push({ row: [1, 0, 0, 0, 0, 0], val: Fi * p.e });
      if (p.bcV) cons.push({ row: [0, 1, 0, 0, 0, 0], val: Fi });
      if (p.bcP) cons.push({ row: [0, 0, 2, 0, 0, 0], val: 0 });
      const a = fitM(zs, Mm, deg, cons);
      if (!a) return { ...base, fail: true };
      const a1 = der(a), a2 = der(a1);
      const fitV = zs.map(z => pv(a, z)), mean = Mm.reduce((x, y) => x + y, 0) / Mm.length;
      const ssr = Mm.reduce((t, v, q) => t + (v - fitV[q]) ** 2, 0);
      const sst = Mm.reduce((t, v) => t + (v - mean) ** 2, 0);
      const df = deflection(a, EI, p.e, p.hL, yh, p.z0);
      return {
        ...base, a, a1, a2, Y0: df.Y0, T0: df.T0,
        M0: a[0], V0: a[1] || 0,
        Mb: z => pv(a, z), Vb: z => pv(a1, z), pb: z => -pv(a2, z),
        yAt: df.yAt, R2: sst > 0 ? 1 - ssr / sst : NaN
      };
    } else {
      const zn = [], Mn = [];
      if (p.bcM && !(zs[0] <= 1e-9)) { zn.push(0); Mn.push(Fi * p.e); }
      zs.forEach((z, q) => { zn.push(z); Mn.push(Mm[q]); });
      const o = { top0: zn[0] <= 1e-9, Vtop: p.bcV ? Fi : null, p0zero: p.bcP, tip: false };
      const md = p.method === 'lin' ? linModel(zn, Mn, o) : cubModel(zn, Mn, o);
      const M0 = md.M(0), V0 = p.bcV ? Fi : md.V(0);
      const df = deflGen(numJ(md.M, EI, p.z0), M0, V0, EI, p.e, p.hL, yh, p.z0);
      return {
        ...base, md, Y0: df.Y0, T0: df.T0, M0, V0,
        Mb: md.M, Vb: md.V, pb: md.p, yAt: df.yAt, R2: NaN
      };
    }
  }

  // Evaluate selected forces for charts
  const targetForces = $('inpForces').value.split(',').map(num).filter(x => x > 0);
  const sel = targetForces.map(target => step(target)).filter(r => r && !r.fail);

  // Dense evaluation for P-Y curves
  const dense = [];
  for (let k = 1; k <= p.nsteps; k++) {
    const target = Fmax * (k / p.nsteps) * 0.999;
    const r = step(target);
    if (r && !r.fail) dense.push(r);
  }

  // Generate P-Y data pairs for each depth
  const pyData = {};
  p.pyz.forEach(z => {
    const ptsY = [], ptsP = [];
    dense.forEach(r => {
      const yVal = r.yAt(z) * 1000; // in mm
      const pVal = r.pb(z) / 1000;  // in kN/m
      if (isFinite(yVal) && isFinite(pVal) && yVal > 0 && pVal > 0) {
        ptsY.push(yVal); ptsP.push(pVal);
      }
    });
    const hyp = fitHyp(ptsY, ptsP);
    const pow = fitPow(ptsY, ptsP);
    pyData[z] = { y: ptsY, p: ptsP, hyp, pow };
  });

  S.results = { d, p, EI, CF, s, F, Yv, Fmax, gs, zs, sel, dense, pyData, iMax };

  updateUI();
}

// ==================== UI & VISUALIZATION RENDERING ====================
function updateUI() {
  const R = S.results;
  if (!R || !window.Plotly) return;

  // 1. Status chips
  const chip = (l, v) => `<div class="stat-chip"><small>${l}</small><strong>${v}</strong></div>`;
  $('statusChipsBox').innerHTML =
    chip('ทิศทางวิเคราะห์', R.d === 'NS' ? 'N-S (Y)' : 'E-W (X)') +
    chip('ความแข็งดัด EI', sig(R.EI, 4) + ' N·m²') +
    chip('Calibration Factor', sig(R.CF, 4) + ' N·m/µε') +
    chip('แรงสูงสุดในการทดสอบ', fmt(R.Fmax, 1) + ' N') +
    chip('จำนวน Strain Gauges', R.gs.length + ' ระดับ') +
    chip('สมการโมเมนต์ M(z)', R.p.method === 'poly' ? 'Poly Degree ' + R.p.deg : R.p.method.toUpperCase());

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const paperBg = isDark ? '#13171f' : '#ffffff';
  const fontColor = isDark ? '#cbd5e1' : '#14171a';
  const gridColor = isDark ? '#2d3748' : '#e3dfd7';

  const baseLayout = (xtitle, ytitle) => ({
    font: { family: "'Inter', sans-serif", size: 11, color: fontColor },
    paper_bgcolor: paperBg,
    plot_bgcolor: paperBg,
    margin: { l: 55, r: 25, t: 30, b: 45 },
    xaxis: { title: xtitle, gridcolor: gridColor, zerolinecolor: gridColor },
    yaxis: { title: ytitle, gridcolor: gridColor, zerolinecolor: gridColor },
    showlegend: true,
    legend: { x: 1, y: 1, xanchor: 'right', font: { size: 9 }, bgcolor: 'transparent' }
  });

  // 2. Plot Load-Deflection
  const stride = Math.max(1, Math.floor(R.F.length / 2000));
  const lx = [], ly = [];
  for (let i = 0; i < R.F.length; i += stride) { lx.push(R.Yv[i]); ly.push(R.F[i]); }
  const loadTraces = [
    { x: lx, y: ly, mode: 'lines', name: 'Raw Test Data', line: { color: '#9c9488', width: 1.5 } },
    ...R.sel.map(r => ({
      x: [r.yh * 1000], y: [r.F], mode: 'markers', name: `F = ${fmt(r.F, 0)} N`,
      marker: { size: 8, line: { width: 1, color: '#fff' } }
    }))
  ];
  Plotly.react($('plotLoadDisp'), loadTraces, baseLayout('Pile Head Lateral Deflection, yh (mm)', 'Applied Lateral Load, F (N)'));

  // 3. Profiles along depth (M, V, p, y)
  const zEval = [];
  for (let k = 0; k <= 90; k++) zEval.push(k * R.p.L / 90);

  // Style 1 Academic Palette for lines
  const colors = ['#8b1e1e', '#1e3a8a', '#1e6b43', '#b45309', '#581c87', '#0e7490'];
  const mTraces = [], vTraces = [], pTraces = [], yTraces = [];

  R.sel.forEach((r, idx) => {
    const col = colors[idx % colors.length];
    const lbl = `F = ${fmt(r.F, 0)} N`;

    // M(z)
    mTraces.push({
      x: zEval.map(z => r.Mb(z)), y: zEval, mode: 'lines', name: lbl, line: { color: col, width: 2 }
    });
    mTraces.push({
      x: r.Mm, y: r.zm, mode: 'markers', name: `${lbl} (gauges)`, marker: { color: col, size: 6 }
    });

    // V(z)
    vTraces.push({
      x: zEval.map(z => r.Vb(z)), y: zEval, mode: 'lines', name: lbl, line: { color: col, width: 2 }
    });

    // p(z)
    pTraces.push({
      x: zEval.map(z => r.pb(z)), y: zEval, mode: 'lines', name: lbl, line: { color: col, width: 2 }
    });

    // y(z)
    yTraces.push({
      x: zEval.map(z => r.yAt(z) * 1000), y: zEval, mode: 'lines', name: lbl, line: { color: col, width: 2 }
    });
  });

  const profileLayout = (xtitle) => {
    const l = baseLayout(xtitle, 'Depth z (m)');
    l.yaxis.autorange = 'reversed';
    return l;
  };

  Plotly.react($('plotMoment'), mTraces, profileLayout('Bending Moment, M (N·m)'));
  Plotly.react($('plotShear'), vTraces, profileLayout('Shear Force, V (N)'));
  Plotly.react($('plotSoil'), pTraces, profileLayout('Soil Reaction, p (N/m)'));
  Plotly.react($('plotDefl'), yTraces, profileLayout('Pile Deflection, y (mm)'));

  // 4. P-Y Curves Plot & Table
  const pyTraces = [];
  const pyTableBody = $('tablePyParams').querySelector('tbody');
  pyTableBody.innerHTML = '';

  const depthKeys = Object.keys(R.pyData).sort((a, b) => Number(a) - Number(b));
  depthKeys.forEach((zStr, idx) => {
    const z = Number(zStr);
    const item = R.pyData[z];
    const col = colors[idx % colors.length];

    if (item.y.length) {
      pyTraces.push({
        x: item.y, y: item.p, mode: 'markers', name: `z = ${fmt(z, 2)} m`,
        marker: { color: col, size: 6 }
      });
      if (item.hyp) {
        const yDense = [];
        const maxY = Math.max(...item.y);
        for (let k = 0; k <= 50; k++) yDense.push(k * maxY / 50);
        pyTraces.push({
          x: yDense, y: yDense.map(item.hyp.f), mode: 'lines', name: `z = ${fmt(z, 2)} m (Fit)`,
          line: { color: col, dash: 'dot', width: 1.5 }, showlegend: false
        });
      }

      // Add to summary table
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${fmt(z, 2)}</strong></td>
        <td>${item.hyp ? fmt(item.hyp.k, 3) : '—'}</td>
        <td>${item.hyp ? fmt(item.hyp.pu, 3) : '—'}</td>
        <td>${item.hyp ? fmt(item.hyp.R2, 4) : '—'}</td>
        <td>${item.pow ? fmt(item.pow.A, 3) : '—'}</td>
        <td>${item.pow ? fmt(item.pow.n, 3) : '—'}</td>
        <td>${item.pow ? fmt(item.pow.R2, 4) : '—'}</td>
        <td style="font-family:var(--font-mono);font-size:11px">${item.hyp ? `p = y / (${fmt(item.hyp.a, 4)} + ${fmt(item.hyp.b, 4)}y)` : '—'}</td>
      `;
      pyTableBody.appendChild(tr);
    }
  });

  Plotly.react($('plotPyCurves'), pyTraces, baseLayout('Lateral Deflection, y (mm)', 'Soil Reaction, p (kN/m)'));

  // 5. Populate Report Load Selector
  const repSel = $('selReportForce');
  const prevVal = repSel.value;
  repSel.innerHTML = '';
  R.sel.forEach((r, idx) => {
    const opt = document.createElement('option');
    opt.value = idx;
    opt.textContent = `Load Step ${idx + 1}: F = ${fmt(r.F, 1)} N (yh = ${fmt(r.yh * 1000, 2)} mm)`;
    repSel.appendChild(opt);
  });
  // Default to the last (ultimate) step
  if (R.sel.length) {
    const defIdx = prevVal !== '' && Number(prevVal) < R.sel.length ? Number(prevVal) : R.sel.length - 1;
    repSel.value = defIdx;
    generateReport(defIdx);
  }
}

// ==================== TAB 4: COMPREHENSIVE CALCULATION REPORT GENERATOR ====================
function generateReport(stepIdx) {
  const R = S.results;
  if (!R || !R.sel || !R.sel[stepIdx]) return;
  const r = R.sel[stepIdx];
  const p = R.p;
  const F = r.F;
  const yh_mm = r.yh * 1000;

  const Do = p.D;
  const t = 0.0031;
  const Di = Do - 2 * t;
  const Ip = p.I;
  const Ep = p.E;
  const EI = R.EI;

  // Format date
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  // Step 2 table: gauges and moments
  let gaugeRows = '';
  r.zm.forEach((z, i) => {
    const eps = r.Mm[i] / (R.CF * R.s);
    gaugeRows += `<tr>
      <td>SG${i + 1}</td>
      <td>${fmt(z, 2)}</td>
      <td>${fmt(eps, 1)}</td>
      <td>${fmt(R.CF, 5)}</td>
      <td><strong>${fmt(r.Mm[i], 3)}</strong></td>
    </tr>`;
  });

  // Step 3 polynomial coefficients
  let polyEqStr = '—';
  let polyTable = '';
  if (r.a) {
    polyEqStr = `M(z) = ${fmt(r.a[0], 3)} + ${fmt(r.a[1], 3)}z + ${fmt(r.a[2], 3)}z^2 + ${fmt(r.a[3], 3)}z^3 + ${fmt(r.a[4], 3)}z^4 + ${fmt(r.a[5], 3)}z^5`;
    polyTable = `<table class="rep-table">
      <thead><tr><th>Order i</th><th>Coefficient a_i</th><th>Boundary Condition Imposed</th><th>Constraint Value</th></tr></thead>
      <tbody>
        <tr><td>0 (Constant)</td><td>${fmt(r.a[0], 4)}</td><td>Ground Moment: M(0) = F · e</td><td>${fmt(F * p.e, 4)} N·m</td></tr>
        <tr><td>1 (z¹)</td><td>${fmt(r.a[1], 4)}</td><td>Ground Shear: V(0) = F</td><td>${fmt(F, 2)} N</td></tr>
        <tr><td>2 (z²)</td><td>${fmt(r.a[2], 4)}</td><td>Surface Soil Reaction: p(0) = 0</td><td>0.00 N/m</td></tr>
        <tr><td>3 (z³)</td><td>${fmt(r.a[3], 4)}</td><td>Least Squares Polynomial Fit</td><td>—</td></tr>
        <tr><td>4 (z⁴)</td><td>${fmt(r.a[4], 4)}</td><td>Least Squares Polynomial Fit</td><td>—</td></tr>
        <tr><td>5 (z⁵)</td><td>${fmt(r.a[5], 4)}</td><td>Least Squares Polynomial Fit</td><td>—</td></tr>
      </tbody>
    </table>`;
  }

  // Step 4 evaluated table
  const evalZ = [0.00, 0.05, 0.10, 0.15, 0.20, 0.30, 0.40, 0.50, 0.60, 0.70, 0.80, 0.90];
  let evalRows = '';
  evalZ.forEach(z => {
    evalRows += `<tr>
      <td>${fmt(z, 2)}</td>
      <td>${fmt(r.Mb(z), 3)}</td>
      <td>${fmt(r.Vb(z), 2)}</td>
      <td>${fmt(r.pb(z), 1)}</td>
      <td>${fmt(r.yAt(z) * 1000, 3)}</td>
    </tr>`;
  });

  // Step 6 p-y summary table
  let pyRepRows = '';
  Object.keys(R.pyData).sort((a, b) => Number(a) - Number(b)).forEach(zStr => {
    const z = Number(zStr);
    const it = R.pyData[z];
    if (it && it.hyp) {
      pyRepRows += `<tr>
        <td>${fmt(z, 2)}</td>
        <td>${fmt(it.hyp.k, 3)}</td>
        <td>${fmt(it.hyp.pu, 3)}</td>
        <td>${fmt(it.hyp.R2, 4)}</td>
        <td>${it.pow ? fmt(it.pow.A, 3) : '—'}</td>
        <td>${it.pow ? fmt(it.pow.n, 3) : '—'}</td>
      </tr>`;
    }
  });

  const repHTML = `
    <div class="rep-header">
      <h1>Technical Calculation &amp; Mechanics Derivation Report</h1>
      <h2>Lateral Pile Analysis &amp; Non-linear P-Y Spring Synthesis</h2>
      <div class="rep-meta-box">
        <div>
          <p><strong>Project / Data Source:</strong> ${esc(S.fileName)}</p>
          <p><strong>Loading Direction:</strong> ${R.d === 'NS' ? 'North–South (Y-axis)' : 'East–West (X-axis)'}</p>
          <p><strong>Analysis Target Load:</strong> F = ${fmt(F, 2)} N (yh = ${fmt(yh_mm, 2)} mm)</p>
        </div>
        <div>
          <p><strong>Date:</strong> ${dateStr}</p>
          <p><strong>Governing Theory:</strong> Euler–Bernoulli Beam on Elastic Foundation</p>
          <p><strong>Moment Fit Method:</strong> ${p.method === 'poly' ? `Constrained Polynomial (Degree ${p.deg})` : p.method.toUpperCase()}</p>
        </div>
      </div>
    </div>

    <!-- Section 1 -->
    <div class="rep-sec">
      <h3>1. Pile Section Geometry and Flexural Rigidity (EI)</h3>
      <p>
        The model pile is constructed from structural aluminum pipe (Grade 6061-T6). In accordance with Dissertation Table 3.2, 
        the physical dimensions and Young's modulus are defined as follows:
      </p>
      <ul style="margin-left:24px;margin-bottom:8px">
        <li>Outer Diameter: $D_o = ${fmt(Do * 1000, 2)}\\text{ mm} = ${fmt(Do, 4)}\\text{ m}$</li>
        <li>Wall Thickness: $t = ${fmt(t * 1000, 2)}\\text{ mm} = ${fmt(t, 4)}\\text{ m}$</li>
        <li>Inner Diameter: $D_i = D_o - 2t = ${fmt(Di * 1000, 2)}\\text{ mm} = ${fmt(Di, 4)}\\text{ m}$</li>
        <li>Modulus of Elasticity: $E_p = 65\\text{ GPa} = 6.50 \\times 10^{10}\\text{ N/m}^2$</li>
      </ul>
      <p>The cross-sectional moment of inertia ($I_p$) for a hollow circular tube is computed as:</p>
      <div class="eq-block">
        <div class="eq-math">$$I_p = \\frac{\\pi (D_o^4 - D_i^4)}{64} = \\frac{\\pi (${fmt(Do, 4)}^4 - ${fmt(Di, 4)}^4)}{64} = 2.536 \\times 10^{-8}\\text{ m}^4$$</div>
        <div class="eq-num">(1)</div>
      </div>
      <p>The flexural rigidity ($E_p I_p$) governing pile bending behavior is:</p>
      <div class="eq-block">
        <div class="eq-math">$$E_p I_p = (6.50 \\times 10^{10}\\text{ N/m}^2) \\times (2.536 \\times 10^{-8}\\text{ m}^4) = 1,648.4\\text{ N}\\cdot\\text{m}^2 = 1.6484\\text{ kN}\\cdot\\text{m}^2$$</div>
        <div class="eq-num">(2)</div>
      </div>
    </div>

    <!-- Section 2 -->
    <div class="rep-sec">
      <h3>2. Strain Gauge Calibration and Bending Moment Conversion</h3>
      <p>
        Bending strains ($\\\\varepsilon$) measured by internal strain gauge bridges are converted to bending moment ($M$) 
        using the experimental cantilever calibration factor ($CF$) obtained in Dissertation Section 3.3.3.2 ($R^2 \\\\approx 0.999$):
      </p>
      <div class="eq-block">
        <div class="eq-math">$$M(z_i) = CF \\times \\varepsilon(z_i)$$</div>
        <div class="eq-num">(3)</div>
      </div>
      <p>where $CF = ${fmt(R.CF, 5)}\\\\text{ N}\\\\cdot\\\\text{m}/\\\\mu\\\\varepsilon$ for the ${R.d === 'NS' ? 'N–S' : 'E–W'} axis. At the target load $F = ${fmt(F, 2)}\\\\text{ N}$, the measured strain and derived moment values are:</p>
      <table class="rep-table">
        <thead>
          <tr><th>Gauge ID</th><th>Depth z (m)</th><th>Strain ε (µε)</th><th>CF (N·m/µε)</th><th>Calculated Moment M (N·m)</th></tr>
        </thead>
        <tbody>
          ${gaugeRows}
        </tbody>
      </table>
    </div>

    <!-- Section 3 -->
    <div class="rep-sec">
      <h3>3. Moment Profile Mathematical Formulation and Boundary Conditions</h3>
      <p>
        The discrete bending moments along the embedded pile length ($L = 0.90\\\\text{ m}$) are fitted using a 5th-order polynomial. 
        To avoid numerical differentiation instability at the ground surface, boundary conditions are explicitly enforced using a constrained least-squares Lagrange Multipliers formulation:
      </p>
      <div class="eq-block">
        <div class="eq-math">$$M(z) = a_0 + a_1 z + a_2 z^2 + a_3 z^3 + a_4 z^4 + a_5 z^5$$</div>
        <div class="eq-num">(4)</div>
      </div>
      <p>The imposed physical boundary conditions at the ground line ($z = 0$) are:</p>
      <ol style="margin-left:24px;margin-bottom:8px">
        <li><strong>Eccentric Load Moment:</strong> $M(0) = a_0 = F \\times e = (${fmt(F, 2)}) \\times (${fmt(p.e, 3)}) = ${fmt(F * p.e, 3)}\\\\text{ N}\\\\cdot\\\\text{m}$</li>
        <li><strong>Applied Shear Equilibrium:</strong> $V(0) = \\left.\\frac{dM}{dz}\\right|_{z=0} = a_1 = F = ${fmt(F, 2)}\\\\text{ N}$</li>
        <li><strong>Surface Soil Reaction:</strong> $p(0) = -\\\\left.\\frac{d^2M}{dz^2}\\\\right|_{z=0} = -2a_2 = 0 \\implies a_2 = 0$</li>
      </ol>
      ${polyTable}
      <p><strong>Derived Equation:</strong> $${polyEqStr}$$ with coefficient of determination $R^2 = ${fmt(r.R2, 4)}$.</p>
    </div>

    <!-- Section 4 -->
    <div class="rep-sec">
      <h3>4. Analytical Derivation of Shear Force and Soil Reaction Profiles</h3>
      <p>
        From Euler–Bernoulli beam mechanics, shear force ($V$) and soil reaction ($p$) are derived directly from the analytical derivatives of $M(z)$:
      </p>
      <div class="eq-block">
        <div class="eq-math">$$V(z) = \\frac{dM}{dz} = a_1 + 2a_2 z + 3a_3 z^2 + 4a_4 z^3 + 5a_5 z^4$$</div>
        <div class="eq-num">(5)</div>
      </div>
      <div class="eq-block">
        <div class="eq-math">$$p(z) = -\\frac{d^2M}{dz^2} = -\\left(2a_2 + 6a_3 z + 12a_4 z^2 + 20a_5 z^3\\right)$$</div>
        <div class="eq-num">(6)</div>
      </div>
      <table class="rep-table">
        <thead>
          <tr><th>Depth z (m)</th><th>Moment M(z) (N·m)</th><th>Shear V(z) (N)</th><th>Soil Reaction p(z) (N/m)</th><th>Deflection y(z) (mm)</th></tr>
        </thead>
        <tbody>
          ${evalRows}
        </tbody>
      </table>
    </div>

    <!-- Section 5 -->
    <div class="rep-sec">
      <h3>5. Double Integration for Pile Lateral Deflection Profile</h3>
      <p>
        The lateral deflection $y(z)$ is obtained through closed-form double integration of the beam curvature $\\\\frac{d^2y}{dz^2} = \\\\frac{M(z)}{E_p I_p}$:
      </p>
      <div class="eq-block">
        <div class="eq-math">$$y(z) = Y_0 + \\theta_0 z + \\frac{1}{E_p I_p} \\iint_{0}^{z} M(\\\\xi)\\, d\\\\xi\\, d\\\\xi$$</div>
        <div class="eq-num">(7)</div>
      </div>
      <p>
        The integration constants ($Y_0, \\\\theta_0$) are resolved using the two physical boundary conditions:
      </p>
      <ul style="margin-left:24px;margin-bottom:8px">
        <li>Measured deflection at LVDT level: $y(-h_L) = y_{\\\\text{measured}} = ${fmt(yh_mm, 3)}\\\\text{ mm}$, corrected for free-length bending $M = F(e+z)$.</li>
        <li>Point of zero lateral deflection: $y(z_0) = 0$ at pivot depth $z_0 = ${fmt(p.z0, 2)}\\\\text{ m}$.</li>
      </ul>
      <p>Resulting initial ground parameters: Ground Line Deflection $Y_0 = ${fmt(r.Y0 * 1000, 3)}\\\\text{ mm}$, Ground Rotation $\\\\theta_0 = ${fmt(r.T0, 5)}\\\\text{ rad}$.</p>
    </div>

    <!-- Section 6 -->
    <div class="rep-sec">
      <h3>6. Non-linear P-Y Curve Synthesis and Parameter Extraction</h3>
      <p>
        By repeating the derivation across all load steps, $(y, p)$ response pairs are synthesized at discrete depths. 
        The curves are modeled using the Kondner Hyperbolic relation via non-linear Levenberg–Marquardt optimization:
      </p>
      <div class="eq-block">
        <div class="eq-math">$$p = \\frac{y}{\\frac{1}{k_{\\text{ini}}} + \\frac{y}{p_u}} = \\frac{y}{a + b\\cdot y}$$</div>
        <div class="eq-num">(8)</div>
      </div>
      <p>
        where $k_{\\\\text{ini}} = 1/a$ represents the initial tangent subgrade reaction modulus, and $p_u = 1/b$ is the ultimate lateral soil capacity.
      </p>
      <table class="rep-table">
        <thead>
          <tr><th>Depth z (m)</th><th>k_ini (kN/m/mm)</th><th>pu (kN/m)</th><th>Hyperbolic R²</th><th>Power Law A</th><th>Power Law n</th></tr>
        </thead>
        <tbody>
          ${pyRepRows}
        </tbody>
      </table>
    </div>
  `;

  $('reportContentDynamic').innerHTML = repHTML;

  // Render KaTeX math
  if (window.renderMathInElement) {
    renderMathInElement($('reportContentDynamic'), {
      delimiters: [
        {left: '$$', right: '$$', display: true},
        {left: '$', right: '$', display: false}
      ],
      throwOnError: false
    });
  }
}

// ==================== ORIGINLAB EXPORT ENGINE ====================
function downloadFile(content, fileName, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = fileName;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 1. Export Profiles for OriginLab
function exportOriginProfiles() {
  const R = S.results;
  if (!R || !R.sel) return;
  const zEval = [];
  for (let k = 0; k <= 90; k++) zEval.push(k * R.p.L / 90);

  const cols = ['Depth'];
  const units = ['m'];
  const comments = ['z coordinate'];

  R.sel.forEach((r, idx) => {
    const fStr = `${fmt(r.F, 0)}N`;
    cols.push(`Moment_${fStr}`, `Shear_${fStr}`, `Soil_Reaction_${fStr}`, `Deflection_${fStr}`);
    units.push('N*m', 'N', 'N/m', 'mm');
    comments.push(`M at ${fStr}`, `V at ${fStr}`, `p at ${fStr}`, `y at ${fStr}`);
  });

  const lines = [cols.join(','), units.join(','), comments.join(',')];
  zEval.forEach(z => {
    const row = [fmt(z, 4)];
    R.sel.forEach(r => {
      row.push(fmt(r.Mb(z), 4), fmt(r.Vb(z), 3), fmt(r.pb(z), 2), fmt(r.yAt(z) * 1000, 4));
    });
    lines.push(row.join(','));
  });

  downloadFile(lines.join('\\n'), `Origin_Profiles_${R.d}_${S.fileName.replace(/\\.[^/.]+$/, '')}.csv`, 'text/csv');
}

// 2. Export P-Y Curves for OriginLab
function exportOriginPYCurves() {
  const R = S.results;
  if (!R || !R.pyData) return;
  const depthKeys = Object.keys(R.pyData).sort((a, b) => Number(a) - Number(b));

  const cols = [];
  const units = [];
  const comments = [];

  let maxLen = 0;
  depthKeys.forEach(zStr => {
    const it = R.pyData[zStr];
    cols.push(`y_${zStr}m`, `p_${zStr}m`);
    units.push('mm', 'kN/m');
    comments.push(`Lateral Deflection at z=${zStr}m`, `Soil Reaction at z=${zStr}m`);
    if (it.y.length > maxLen) maxLen = it.y.length;
  });

  const lines = [cols.join(','), units.join(','), comments.join(',')];
  for (let i = 0; i < maxLen; i++) {
    const row = [];
    depthKeys.forEach(zStr => {
      const it = R.pyData[zStr];
      row.push(i < it.y.length ? fmt(it.y[i], 4) : '');
      row.push(i < it.p.length ? fmt(it.p[i], 4) : '');
    });
    lines.push(row.join(','));
  }

  downloadFile(lines.join('\\n'), `Origin_PY_Curves_${R.d}_${S.fileName.replace(/\\.[^/.]+$/, '')}.csv`, 'text/csv');
}

// 3. Export P-Y Parameters for OriginLab
function exportOriginParameters() {
  const R = S.results;
  if (!R || !R.pyData) return;
  const depthKeys = Object.keys(R.pyData).sort((a, b) => Number(a) - Number(b));

  const lines = [
    'Depth,k_ini,p_u,R2_Hyperbolic,Power_A,Power_n,R2_Power',
    'm,kN/m/mm,kN/m,fraction,dimensionless,dimensionless,fraction',
    'Depth coordinate,Initial Subgrade Reaction,Ultimate Resistance,Hyperbolic R-Square,Power Law Coefficient,Power Law Exponent,Power Law R-Square'
  ];

  depthKeys.forEach(zStr => {
    const z = Number(zStr);
    const it = R.pyData[z];
    lines.push([
      fmt(z, 2),
      it.hyp ? fmt(it.hyp.k, 4) : '',
      it.hyp ? fmt(it.hyp.pu, 4) : '',
      it.hyp ? fmt(it.hyp.R2, 4) : '',
      it.pow ? fmt(it.pow.A, 4) : '',
      it.pow ? fmt(it.pow.n, 4) : '',
      it.pow ? fmt(it.pow.R2, 4) : ''
    ].join(','));
  });

  downloadFile(lines.join('\\n'), `Origin_PY_Parameters_${R.d}_${S.fileName.replace(/\\.[^/.]+$/, '')}.csv`, 'text/csv');
}

// 4. Copy LaTeX Equations
function copyLatexEquations() {
  const R = S.results;
  if (!R || !R.pyData) return;
  let text = '% P-Y Curve Non-linear Models extracted via P-Y Curve Pro\\n';
  Object.keys(R.pyData).sort((a, b) => Number(a) - Number(b)).forEach(zStr => {
    const it = R.pyData[zStr];
    if (it.hyp) {
      text += `% Depth z = ${zStr} m\\n`;
      text += `p(y) = \\\\frac{y}{${fmt(it.hyp.a, 4)} + ${fmt(it.hyp.b, 4)} y} \\\\quad (k_{\\\\text{ini}} = ${fmt(it.hyp.k, 3)}\\\\text{ kN/m/mm},\\\\, p_u = ${fmt(it.hyp.pu, 3)}\\\\text{ kN/m},\\\\, R^2 = ${fmt(it.hyp.R2, 4)})\\n`;
    }
  });
  navigator.clipboard.writeText(text).then(() => alert('คัดลอกสมการ LaTeX เรียบร้อยแล้ว สามารถนำไปวางใน Overleaf / Paper ได้ทันที!'));
}

// ==================== EVENT BINDINGS & BOOTSTRAP ====================
function initEvents() {
  // Navigation tabs
  document.querySelectorAll('.nav-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      const targetId = btn.getAttribute('data-tab');
      $(targetId).classList.add('active');
      S.activeTab = targetId;
      window.dispatchEvent(new Event('resize'));
    });
  });

  // Theme toggle
  $('btnTheme').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    updateUI();
  });

  // Hero buttons
  $('btnGoAnalysis').addEventListener('click', () => {
    document.querySelector('.nav-tab[data-tab="tab-mechanics"]').click();
  });
  $('btnReloadDemo').addEventListener('click', () => {
    bootDemo();
  });

  // Quick Depth buttons
  $('btnShiftDepth').addEventListener('click', () => {
    const d = dir(), m = S.map[d], gr = S.groups[m.grp];
    if (!gr) return;
    gr.items.forEach(k => {
      const st = m.gauges[k];
      if (st && isFinite(st.depth)) {
        st.depth = Math.max(0, Math.round((st.depth - 0.05) * 1000) / 1000);
        const inp = $('gz' + k);
        if (inp) inp.value = st.depth;
      }
    });
    run();
  });

  $('btnResetDepth').addEventListener('click', () => {
    const d = dir(), m = S.map[d], gr = S.groups[m.grp];
    if (!gr) return;
    gr.items.forEach(k => {
      const c = S.cols[k], st = m.gauges[k];
      if (c && c.g && st) {
        st.depth = c.g.depth;
        const inp = $('gz' + k);
        if (inp) inp.value = st.depth;
      }
    });
    run();
  });

  // Input change listeners
  ['dirNS', 'dirEW'].forEach(id => $(id).addEventListener('change', () => { buildMapUI(); run(); }));
  ['colF', 'colY'].forEach(id => $(id).addEventListener('change', () => {
    const d = dir(); S.map[d][id === 'colF' ? 'F' : 'Y'] = num($(id).value); run();
  }));
  $('grpSelect').addEventListener('change', () => {
    const d = dir(); S.map[d].grp = num($('grpSelect').value); buildGauges(); run();
  });
  $('sheetSelect').addEventListener('change', () => {
    loadSheet($('sheetSelect').value, false);
  });

  // Mechanics controls
  $('btnRunAnalysis').addEventListener('click', run);
  $('btnUpdatePy').addEventListener('click', run);
  $('selMethod').addEventListener('change', () => {
    $('wrapDeg').hidden = $('selMethod').value !== 'poly';
    run();
  });

  // File Upload
  $('fileInput').addEventListener('change', e => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = ev => {
      try {
        const data = new Uint8Array(ev.target.result);
        const wb = XLSX.read(data, { type: 'array' });
        loadWorkbook(wb, f.name, false);
      } catch (err) { alert('เกิดข้อผิดพลาดในการอ่านไฟล์: ' + err.message); }
    };
    r.readAsArrayBuffer(f);
  });

  // Helper calculators
  $('btnCalcI').addEventListener('click', () => {
    const Do = num($('inpD').value), t = num($('inpt').value);
    const Di = Do - 2 * t;
    if (Do > 0 && Di > 0) {
      const I = Math.PI * (Math.pow(Do, 4) - Math.pow(Di, 4)) / 64;
      $('inpI').value = I.toExponential(4);
      run();
    }
  });

  $('btnCalcCF').addEventListener('click', () => {
    const E = num($('inpE').value) * 1e9, I = num($('inpI').value), D = num($('inpD').value);
    if (E > 0 && I > 0 && D > 0) {
      const cf = (E * I / (D / 2)) * 1e-6;
      if (dir() === 'NS') $('inpCFNS').value = cf.toFixed(5);
      else $('inpCFEW').value = cf.toFixed(5);
      run();
    }
  });

  // OriginLab Buttons
  $('btnExpOriginProfiles').addEventListener('click', exportOriginProfiles);
  $('btnExpOriginPY').addEventListener('click', exportOriginPYCurves);
  $('btnExpOriginParams').addEventListener('click', exportOriginParameters);
  $('btnCopyLatexEqs').addEventListener('click', copyLatexEquations);

  // Report Buttons
  $('selReportForce').addEventListener('change', e => {
    generateReport(Number(e.target.value));
  });
  $('btnPrintReport').addEventListener('click', () => window.print());
  $('btnCopyReportLatex').addEventListener('click', copyLatexEquations);
}

function bootDemo() {
  const txt = $('sample').textContent.trim();
  try {
    loadWorkbook(XLSX.read(txt, { type: 'string' }), 'TR-All-YX-X0.0MLR.xlsx (TS-ALL)', true);
  } catch (e) {
    console.error('Demo loading failed:', e);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  initEvents();
  bootDemo();
});
</script>
</body>
</html>
"""

# Save to c:\file collector\code\P-Y curve\index.html
with open(r'c:\file collector\code\P-Y curve\index.html', 'w', encoding='utf-8') as out_f:
    out_f.write(prod_html)
print("Saved production index.html")

# Also update the user uploaded artifact
artifact_path = r'C:/Users/ADMIN/.gemini/antigravity/brain/cf3bfc4d-4c55-45fa-8a00-212b9ad8da65/.user_uploaded/media_1793556617967_1a075115.html'
with open(artifact_path, 'w', encoding='utf-8') as out_art:
    out_art.write(prod_html)
print("Updated artifact index.html")
