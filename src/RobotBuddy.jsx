import React from 'react';

export default function RobotBuddy({ mood = 'happy', compact = false }) {
  const face = mood === 'thinking' ? '🤔' : mood === 'surprised' ? '😮' : mood === 'sad' ? '🥺' : mood === 'celebrate' ? '😄' : '😊';
  return (
    <div className={`buddy ${compact ? 'buddy-compact' : ''}`} aria-label="Robot AI Buddy">
      <div className="buddy-antenna"><span /></div>
      <div className="buddy-head">
        <div className="buddy-ear left" />
        <div className="buddy-screen"><span>{face}</span></div>
        <div className="buddy-ear right" />
      </div>
      <div className="buddy-neck" />
      <div className="buddy-body"><span className="buddy-badge">AI</span></div>
      <div className="buddy-arm left" /><div className="buddy-arm right" />
      <div className="buddy-leg left" /><div className="buddy-leg right" />
    </div>
  );
}
