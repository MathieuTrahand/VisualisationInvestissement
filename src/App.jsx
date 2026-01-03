import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './App.css';

const Simulateur = () => {
  const [initial, setInitial] = useState(17000);
  const [mensuel, setMensuel] = useState(500);
  const [taux, setTaux] = useState(7);
  const [duree, setDuree] = useState(40);

  // --- LOGIQUE DE CALCUL (Optimisée) ---
  const { chartData, stats } = useMemo(() => {
    let data = [];
    let capital = initial;
    let totalVerse = initial;
   // ANCIEN :  const tauxMensuel = (taux / 100) / 12; 
   const tauxMensuel = Math.pow(1 + taux / 100, 1 / 12) - 1;

    data.push({ annee: 0, totalVerse, interets: 0, capital });

    for (let annee = 1; annee <= duree; annee++) {
      for (let m = 0; m < 12; m++) {
        capital += capital * tauxMensuel;
        capital += mensuel;
        totalVerse += mensuel;
      }
      data.push({
        annee: annee,
        totalVerse: Math.round(totalVerse),
        interets: Math.round(capital - totalVerse),
        capital: Math.round(capital)
      });
    }
    const finalData = data[data.length - 1];
    const multiplicateur = finalData.totalVerse > 0 
      ? (finalData.capital / finalData.totalVerse).toFixed(2) 
      : 0;
      
    return { chartData: data, stats: { ...finalData, multiplicateur } };
  }, [initial, mensuel, taux, duree]);

  // Petit helper pour formater les devises
  const formatEuro = (val) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="app-container">
      <header>
        <h1>Simulateur d'Intérêts Composés</h1>
        <p style={{ color: '#6b7280', marginTop: '5px' }}>Visualisez la puissance du temps sur votre argent</p>
      </header>

      <div className="dashboard-grid">
        
        {/* --- COLONNE DE GAUCHE : CONTRÔLES --- */}
        <div className="card controls-panel">
          <div className="controls-title">
            <span>🎛️</span> Paramètres
          </div>

          <div className="input-group">
            <div className="label-row">
              <label>Capital de départ</label>
              <span className="val-highlight">{formatEuro(initial)}</span>
            </div>
            <input type="range" min="0" max="100000" step="1000" value={initial} onChange={(e) => setInitial(Number(e.target.value))} />
          </div>

          <div className="input-group">
            <div className="label-row">
              <label>Épargne Mensuelle</label>
              <span className="val-highlight">{formatEuro(mensuel)}</span>
            </div>
            <input type="range" min="0" max="5000" step="50" value={mensuel} onChange={(e) => setMensuel(Number(e.target.value))} />
          </div>

          <div className="input-group">
            <div className="label-row">
              <label>Rendement Annuel</label>
              <span className="val-highlight">{taux} %</span>
            </div>
            <input type="range" min="0" max="15" step="0.5" value={taux} onChange={(e) => setTaux(Number(e.target.value))} />
            <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '5px' }}>
                {taux < 3 ? "Livret A / Fonds Euro" : taux < 7 ? "Bourse (Prudent)" : "Bourse (Dynamique)"}
            </div>
          </div>

          <div className="input-group">
            <div className="label-row">
              <label>Durée</label>
              <span className="val-highlight">{duree} ans</span>
            </div>
            <input type="range" min="1" max="50" step="1" value={duree} onChange={(e) => setDuree(Number(e.target.value))} />
          </div>
        </div>

        {/* --- COLONNE DE DROITE : VISUALISATION --- */}
        <div className="right-panel">
          
          {/* 1. Les KPIs (Chiffres Clés) */}
          <div className="kpi-container">
            <div className="card kpi-box">
              <div className="kpi-label">Effort d'épargne</div>
              <div className="kpi-value">{formatEuro(stats.totalVerse)}</div>
            </div>
            <div className="card kpi-box">
              <div className="kpi-label">Intérêts Gagnés</div>
              <div className="kpi-value green">{formatEuro(stats.interets)}</div>
            </div>
            <div className="card kpi-box" style={{ background: '#eef2ff', borderColor: '#c7d2fe' }}>
              <div className="kpi-label" style={{ color: '#4338ca' }}>Capital Final</div>
              <div className="kpi-value" style={{ color: '#3730a3' }}>{formatEuro(stats.capital)}</div>
              <span className="badge-multi">x{stats.multiplicateur} la mise</span>
            </div>
          </div>

          {/* 2. Le Graphique */}
          {/* NOTE: J'ai retiré le style={{ height: '500px' }} ici ! */}
          <div className="card chart-box">
             <h3 style={{ margin: '0 0 10px 0', fontSize: '1rem', color: '#374151', flexShrink: 0 }}>Projection dans le temps</h3>
             
             {/* Le conteneur prend tout le reste de la place */}
             <div style={{ flex: 1, width: '100%', minHeight: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradInterets" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="gradVerse" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="annee" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 11}} dy={10} />
                  <YAxis tickFormatter={(val) => `${val/1000}k`} axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 11}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    formatter={(value) => formatEuro(value)}
                  />
                  <Area type="monotone" dataKey="totalVerse" stackId="1" stroke="#6366f1" strokeWidth={2} fill="url(#gradVerse)" name="Mon épargne" />
                  <Area type="monotone" dataKey="interets" stackId="1" stroke="#10b981" strokeWidth={2} fill="url(#gradInterets)" name="Intérêts générés" />
                </AreaChart>
              </ResponsiveContainer>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Simulateur;
