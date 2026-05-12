import { supabase } from './supabase';
import { InternReview } from './intern-reviews';

export interface StatsData {
  summary: {
    totalReviews: number;
    totalUniversities: number;
    totalPositions: number;
  };
  positionDistribution: { name: string; value: number }[];
  universityDistribution: { name: string; value: number }[];
  monthlyTrend: { month: string; count: number }[];
  popularSkills: { name: string; count: number }[];
}

export async function fetchInternStats(): Promise<StatsData> {
  const { data, error } = await supabase
    .from('intern_reviews')
    .select('*')
    .eq('policie', 'อนุญาต');

  if (error) throw error;
  const reviews = data as InternReview[];

  // 1. Summary
  const universities = new Set(reviews.map(r => r.university).filter(Boolean));
  const positions = new Set(reviews.map(r => r.position).filter(Boolean));

  // 2. Position Distribution
  const positionMap: Record<string, number> = {};
  reviews.forEach(r => {
    if (r.position) {
      positionMap[r.position] = (positionMap[r.position] || 0) + 1;
    }
  });
  const positionDistribution = Object.entries(positionMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  // 3. University Distribution
  const uniMap: Record<string, number> = {};
  reviews.forEach(r => {
    if (r.university) {
      uniMap[r.university] = (uniMap[r.university] || 0) + 1;
    }
  });
  const universityDistribution = Object.entries(uniMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
  
  const topUniTotal = universityDistribution.reduce((acc, curr) => acc + curr.value, 0);
  if (reviews.length > topUniTotal) {
    universityDistribution.push({ name: 'อื่นๆ', value: reviews.length - topUniTotal });
  }

  // 4. Monthly Trend
  const monthlyMap: Record<string, number> = {};
  reviews.forEach(r => {
    const date = new Date(r.created_at);
    const monthKey = date.toLocaleDateString('th-TH', { year: 'numeric', month: 'short' });
    monthlyMap[monthKey] = (monthlyMap[monthKey] || 0) + 1;
  });
  const monthlyTrend = Object.entries(monthlyMap)
    .map(([month, count]) => ({ month, count }))
    .slice(-12); // Last 12 months

  // 5. Popular Skills
  const skillMap: Record<string, number> = {};
  reviews.forEach(r => {
    if (r.skill) {
      r.skill.split(',').forEach(s => {
        const skillName = s.trim();
        if (skillName) {
          skillMap[skillName] = (skillMap[skillName] || 0) + 1;
        }
      });
    }
  });
  const popularSkills = Object.entries(skillMap)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);

  return {
    summary: {
      totalReviews: reviews.length,
      totalUniversities: universities.size,
      totalPositions: positions.size,
    },
    positionDistribution,
    universityDistribution,
    monthlyTrend,
    popularSkills,
  };
}
