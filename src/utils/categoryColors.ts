// Category color mapping system for consistent visual identification
export interface CategoryColor {
  bg: string;
  text: string;
  border?: string;
}

export const categoryColors: Record<string, CategoryColor> = {
  'General': {
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    border: 'border-gray-300'
  },
  'Technology': {
    bg: 'bg-blue-100',
    text: 'text-blue-700',
    border: 'border-blue-300'
  },
  'Business': {
    bg: 'bg-green-100',
    text: 'text-green-700',
    border: 'border-green-300'
  },
  'Creativity': {
    bg: 'bg-purple-100',
    text: 'text-purple-700',
    border: 'border-purple-300'
  },
  'Education': {
    bg: 'bg-yellow-100',
    text: 'text-yellow-700',
    border: 'border-yellow-300'
  },
  'Health & Wellness': {
    bg: 'bg-red-100',
    text: 'text-red-700',
    border: 'border-red-300'
  },
  'Money & Finance': {
    bg: 'bg-emerald-100',
    text: 'text-emerald-700',
    border: 'border-emerald-300'
  },
  'Career': {
    bg: 'bg-indigo-100',
    text: 'text-indigo-700',
    border: 'border-indigo-300'
  },
  'Lifestyle': {
    bg: 'bg-pink-100',
    text: 'text-pink-700',
    border: 'border-pink-300'
  },
  'Entertainment': {
    bg: 'bg-orange-100',
    text: 'text-orange-700',
    border: 'border-orange-300'
  },
  'Science': {
    bg: 'bg-cyan-100',
    text: 'text-cyan-700',
    border: 'border-cyan-300'
  },
  'Relationships': {
    bg: 'bg-rose-100',
    text: 'text-rose-700',
    border: 'border-rose-300'
  }
};

// Helper function to get category colors
export const getCategoryColors = (category: string): CategoryColor => {
  return categoryColors[category] || categoryColors['General'];
};

// Helper function to get category color classes for a component
export const getCategoryColorClasses = (category: string): string => {
  const colors = getCategoryColors(category);
  return `${colors.bg} ${colors.text}`;
};