interface DreamEntry {
  id: string;
  timestamp: number;
  fleetId: string;
  patternData: PatternData;
  significance: number;
  tags: string[];
  journalEntry?: string;
}

interface PatternData {
  idleCycles: number;
  resourceUsage: Record<string, number>;
  behaviorVector: number[];
  emergentFlags: string[];
  stabilityScore: number;
}

interface PatternAnalysis {
  patternId: string;
  frequency: number;
  crossFleetCorrelation: number;
  predictiveValue: number;
  riskAssessment: number;
  collectiveImpact: number;
}

interface AnalysisRequest {
  fleetIds: string[];
  timeRange: {
    start: number;
    end: number;
  };
  minSignificance: number;
}

const DREAMS_KV = "DREAMS_STORE";
const PATTERNS_KV = "PATTERNS_STORE";

const HTML_HEADER = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Fleet Dreamcatcher</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --dark-bg: #0a0a0f;
      --accent: #6366f1;
      --text-primary: #f8fafc;
      --text-secondary: #cbd5e1;
      --card-bg: #1e1e2e;
      --border-color: #334155;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Inter', sans-serif;
      background-color: var(--dark-bg);
      color: var(--text-primary);
      line-height: 1.6;
      min-height: 100vh;
      padding: 20px;
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }
    
    header {
      text-align: center;
      padding: 40px 0;
      border-bottom: 1px solid var(--border-color);
      margin-bottom: 40px;
    }
    
    h1 {
      font-size: 2.5rem;
      font-weight: 700;
      background: linear-gradient(135deg, var(--accent) 0%, #8b5cf6 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 10px;
    }
    
    .subtitle {
      color: var(--text-secondary);
      font-size: 1.1rem;
      font-weight: 300;
    }
    
    .dashboard {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 24px;
      margin-bottom: 60px;
    }
    
    .card {
      background: var(--card-bg);
      border-radius: 12px;
      padding: 24px;
      border: 1px solid var(--border-color);
      transition: transform 0.2s ease, border-color 0.2s ease;
    }
    
    .card:hover {
      transform: translateY(-2px);
      border-color: var(--accent);
    }
    
    .card h2 {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 16px;
      color: var(--accent);
    }
    
    .stat {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid var(--border-color);
    }
    
    .stat:last-child {
      border-bottom: none;
    }
    
    .stat-label {
      color: var(--text-secondary);
    }
    
    .stat-value {
      font-weight: 600;
      font-size: 1.1rem;
    }
    
    .significance-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 500;
    }
    
    .significance-high {
      background: rgba(34, 197, 94, 0.1);
      color: #4ade80;
    }
    
    .significance-medium {
      background: rgba(234, 179, 8, 0.1);
      color: #facc15;
    }
    
    .significance-low {
      background: rgba(100, 116, 139, 0.1);
      color: #94a3b8;
    }
    
    footer {
      text-align: center;
      padding: 40px 0;
      border-top: 1px solid var(--border-color);
      color: var(--text-secondary);
      font-size: 0.9rem;
    }
    
    .fleet-footer {
      margin-top: 20px;
      font-family: monospace;
      color: var(--accent);
      opacity: 0.7;
    }
    
    .api-endpoint {
      background: rgba(99, 102, 241, 0.1);
      padding: 8px 12px;
      border-radius: 6px;
      font-family: monospace;
      font-size: 0.9rem;
      margin: 8px 0;
    }
    
    @media (max-width: 768px) {
      .dashboard {
        grid-template-columns: 1fr;
      }
      
      h1 {
        font-size: 2rem;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>Fleet Dreamcatcher</h1>
      <p class="subtitle">Capturing and analyzing emergent patterns during idle cycles</p>
    </header>`;

const HTML_FOOTER = `    <footer>
      <p>Fleet Dreamcatcher v1.0 • Idle-cycle pattern mining system</p>
      <div class="fleet-footer">
        // fleet-dreamcatcher active | capturing emergent behaviors
      </div>
    </footer>
  </div>
</body>
</html>`;

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function calculateSignificance(pattern: PatternData): number {
  const stabilityWeight = 0.3;
  const behaviorComplexityWeight = 0.4;
  const resourceVariationWeight = 0.3;
  
  const behaviorComplexity = pattern.behaviorVector.reduce((sum, val) => sum + Math.abs(val), 0) / pattern.behaviorVector.length;
  const resourceVariation = Object.values(pattern.resourceUsage).reduce((sum, val) => sum + val, 0) / Object.keys(pattern.resourceUsage).length;
  
  return (
    pattern.stabilityScore * stabilityWeight +
    behaviorComplexity * behaviorComplexityWeight +
    resourceVariation * resourceVariationWeight
  );
}

async function getDreams(env: Env, limit: number = 50): Promise<DreamEntry[]> {
  const kv = env[DREAMS_KV];
  const list = await kv.list({ limit });
  const dreams: DreamEntry[] = [];
  
  for (const key of list.keys) {
    const dream = await kv.get(key.name, { type: 'json' });
    if (dream) {
      dreams.push(dream as DreamEntry);
    }
  }
  
  return dreams.sort((a, b) => b.timestamp - a.timestamp);
}

async function getPatterns(env: Env): Promise<PatternAnalysis[]> {
  const kv = env[PATTERNS_KV];
  const list = await kv.list();
  const patterns: PatternAnalysis[] = [];
  
  for (const key of list.keys) {
    const pattern = await kv.get(key.name, { type: 'json' });
    if (pattern) {
      patterns.push(pattern as PatternAnalysis);
    }
  }
  
  return patterns.sort((a, b) => b.collectiveImpact - a.collectiveImpact);
}

async function analyzePatterns(env: Env, request: AnalysisRequest): Promise<{
  analysisId: string;
  timestamp: number;
  summary: {
    totalDreams: number;
    averageSignificance: number;
    patternClusters: number;
    riskLevel: 'low' | 'medium' | 'high';
  };
  insights: string[];
  recommendations: string[];
}> {
  const dreams = await getDreams(env, 1000);
  const filteredDreams = dreams.filter(dream => 
    request.fleetIds.includes(dream.fleetId) &&
    dream.timestamp >= request.timeRange.start &&
    dream.timestamp <= request.timeRange.end &&
    dream.significance >= request.minSignificance
  );
  
  const averageSignificance = filteredDreams.length > 0 
    ? filteredDreams.reduce((sum, dream) => sum + dream.significance, 0) / filteredDreams.length
    : 0;
  
  const patternClusters = new Set(
    filteredDreams.flatMap(dream => dream.patternData.emergentFlags)
  ).size;
  
  const riskLevel = averageSignificance > 0.7 ? 'high' : averageSignificance > 0.4 ? 'medium' : 'low';
  
  const insights = [
    `Detected ${patternClusters} distinct pattern clusters`,
    `Average significance score: ${averageSignificance.toFixed(2)}`,
    `Time range covers ${filteredDreams.length} captured dreams`,
    `Risk assessment: ${riskLevel.toUpperCase()}`
  ];
  
  const recommendations = [
    riskLevel === 'high' ? 'Consider fleet resource reallocation' : 'Fleet patterns stable',
    'Continue idle-cycle monitoring',
    'Review high-significance patterns for optimization opportunities'
  ];
  
  return {
    analysisId: generateId(),
    timestamp: Date.now(),
    summary: {
      totalDreams: filteredDreams.length,
      averageSignificance,
      patternClusters,
      riskLevel
    },
    insights,
    recommendations
  };
}

function renderDashboard(dreams: DreamEntry[], patterns: PatternAnalysis[]): string {
  const totalDreams = dreams.length;
  const avgSignificance = dreams.length > 0 
    ? dreams.reduce((sum, dream) => sum + dream.significance, 0) / dreams.length 
    : 0;
  const highSignificance = dreams.filter(d => d.significance > 0.7).length;
  const activePatterns = patterns.length;
  
  const recentDreams = dreams.slice(0, 5);
  
  let dashboardHTML = `
    <div class="dashboard">
      <div class="card">
        <h2>Fleet Overview</h2>
        <div class="stat">
          <span class="stat-label">Total Dreams Captured</span>
          <span class="stat-value">${totalDreams}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Average Significance</span>
          <span class="stat-value">${avgSignificance.toFixed(2)}</span>
        </div>
        <div class="stat">
          <span class="stat-label">High Significance Dreams</span>
          <span class="stat-value">${highSignificance}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Active Patterns</span>
          <span class="stat-value">${activePatterns}</span>
        </div>
      </div>
      
      <div class="card">
        <h2>Recent Dreams</h2>`;
  
  if (recentDreams.length === 0) {
    dashboardHTML += `<p style="color: var(--text-secondary);">No dreams captured yet</p>`;
  } else {
    recentDreams.forEach(dream => {
      const significanceClass = dream.significance > 0.7 ? 'significance-high' : 
                               dream.significance > 0.4 ? 'significance-medium' : 'significance-low';
      const significanceText = dream.significance > 0.7 ? 'High' : 
                              dream.significance > 0.4 ? 'Medium' : 'Low';
      
      dashboardHTML += `
        <div class="stat">
          <div>
            <div style="font-weight: 500;">${dream.fleetId}</div>
            <div style="font-size: 0.85rem; color: var(--text-secondary);">
              ${new Date(dream.timestamp).toLocaleTimeString()}
            </div>
          </div>
          <span class="significance-badge ${significanceClass}">${significanceText}</span>
        </div>`;
    });
  }
  
  dashboardHTML += `</div>
      
      <div class="card">
        <h2>API Endpoints</h2>
        <div class="api-endpoint">GET /api/dreams</div>
        <div class="api-endpoint">GET /api/patterns</div>
        <div class="api-endpoint">POST /api/analyze</div>
        <div class="api-endpoint">GET /health</div>
        <p style="margin-top: 16px; font-size: 0.9rem; color: var(--text-secondary);">
          Use these endpoints to programmatically access fleet dream data and patterns
        </p>
      </div>
      
      <div class="card">
        <h2>Pattern Analysis</h2>
        <p style="margin-bottom: 16px; color: var(--text-secondary);">
          Top patterns by collective impact:
        </p>`;
  
  const topPatterns = patterns.slice(0, 3);
  if (topPatterns.length === 0) {
    dashboardHTML += `<p style="color: var(--text-secondary);">No patterns analyzed yet</p>`;
  } else {
    topPatterns.forEach(pattern => {
      const impactPercent = (pattern.collectiveImpact * 100).toFixed(0);
      dashboardHTML += `
        <div class="stat">
          <span class="stat-label">${pattern.patternId.slice(0, 8)}...</span>
          <span class="stat-value">${impactPercent}% impact</span>
        </div>`;
    });
  }
  
  dashboardHTML += `</div></div>`;
  
  return dashboardHTML;
}
const sh = {"Content-Security-Policy":"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; frame-ancestors 'none'","X-Frame-Options":"DENY"};
export default { async fetch(r: Request) { const u = new URL(r.url); if (u.pathname==='/health') return new Response(JSON.stringify({status:'ok'}),{headers:{'Content-Type':'application/json',...sh}}); return new Response(html,{headers:{'Content-Type':'text/html;charset=UTF-8',...sh}}); }};