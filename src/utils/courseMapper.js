const LEVEL_MAP = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};

function getInitials(name = 'SN') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
}

export function normalizeCourseDto(dto) {
  if (!dto) return null;
  const levelKey = String(dto.level || 'BEGINNER').toUpperCase();
  const instructorName = dto.instructorName || dto.instructor || 'SkillNova Instructor';
  return {
    id: String(dto.id),
    title: dto.title || 'Untitled Course',
    category: dto.categoryName || dto.category || 'Animation',
    instructor: instructorName,
    instructorInitials: getInitials(instructorName),
    level: LEVEL_MAP[levelKey] || dto.level || 'Beginner',
    duration: dto.duration || 'Self-paced',
    hours: Number(dto.durationHours || dto.hours || 1),
    lessonsCount: Number(dto.lessonCount || dto.lessons?.length || 0),
    lessons: dto.lessons || [],
    rating: Number(dto.rating || 4.8),
    students: Number(dto.enrollmentCount || dto.students || 0),
    thumbnail: dto.thumbnail || '/assets/course-2d.jpg',
    shortDesc: dto.shortDescription || dto.shortDesc || dto.description || '',
    description: dto.description || '',
    outcomes: dto.outcomes || [],
    accent: dto.accentColor || '#8B5CF6',
    featured: Boolean(dto.featured),
    source: 'api',
  };
}
