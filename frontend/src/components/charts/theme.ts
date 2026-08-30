export const CHART_COLORS = {
  grid: '#1c2536',
  axis: '#4a566f',
  teal: '#14b8a6',
  cyan: '#22d3ee',
  critical: '#ef4444',
  high: '#f97316',
  medium: '#f59e0b',
  low: '#3b82f6',
  secure: '#22c55e',
}

export const PIE_PRIORITY_COLORS = [CHART_COLORS.critical, CHART_COLORS.high, CHART_COLORS.medium, CHART_COLORS.low]

export const tooltipStyle = {
  contentStyle: {
    background: '#0d121b',
    border: '1px solid #263252',
    borderRadius: 6,
    fontSize: 11,
    color: '#eef2f8',
  },
  labelStyle: { color: '#8b98b3' },
}
