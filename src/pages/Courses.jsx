import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiX, FiCompass, FiSliders } from 'react-icons/fi';
import { CATEGORIES, COURSES } from '../data/courses';
import { courseService } from '../services/courseService';
import { normalizeCourseDto } from '../utils/courseMapper';
import CourseCard from '../components/CourseCard';
import Button from '../components/Button';

const SORT_LABELS = {
  featured: 'Featured',
  rating: 'Highest Rated',
  popular: 'Most Popular',
  'duration-asc': 'Shortest First',
  'duration-desc': 'Longest First',
};

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialLevel = searchParams.get('level') || 'All';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficulty, setDifficulty] = useState(initialLevel);
  const [sortBy, setSortBy] = useState('featured');
  const [catalogCourses, setCatalogCourses] = useState(COURSES);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const remote = await courseService.listCourses();
        if (active && Array.isArray(remote) && remote.length > 0) {
          setCatalogCourses(remote.map(normalizeCourseDto).filter(Boolean));
        }
      } catch (err) {
        if (active) {
          setCatalogError(err?.message || 'Unable to load live catalog from server.');
        }
      } finally {
        if (active) setCatalogLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
    setDifficulty(searchParams.get('level') || 'All');
  }, [searchParams]);

  const updateParams = (nextCategory, nextLevel) => {
    const params = new URLSearchParams(searchParams);
    if (nextCategory === 'All') {
      params.delete('category');
    } else {
      params.set('category', nextCategory);
    }
    if (nextLevel === 'All') {
      params.delete('level');
    } else {
      params.set('level', nextLevel);
    }
    setSearchParams(params, { replace: true });
  };

  const handleSelectCategory = (catName) => {
    setSelectedCategory(catName);
    updateParams(catName, difficulty);
  };

  const handleSelectDifficulty = (nextLevel) => {
    setDifficulty(nextLevel);
    updateParams(selectedCategory, nextLevel);
  };

  const categoryCounts = useMemo(() => {
    const counts = { All: catalogCourses.length };
    catalogCourses.forEach((course) => {
      counts[course.category] = (counts[course.category] || 0) + 1;
    });
    return counts;
  }, [catalogCourses]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = catalogCourses.filter((course) => {
      const matchCat =
        selectedCategory === 'All' || course.category === selectedCategory;
      const matchLevel = difficulty === 'All' || course.level === difficulty;
      const matchSearch =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.instructor.toLowerCase().includes(q) ||
        course.shortDesc.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.outcomes.some((item) => item.toLowerCase().includes(q));
      return matchCat && matchLevel && matchSearch;
    });

    const sorted = [...matched];
    switch (sortBy) {
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.students - a.students);
        break;
      case 'popular':
        sorted.sort((a, b) => b.students - a.students);
        break;
      case 'duration-asc':
        sorted.sort((a, b) => a.hours - b.hours);
        break;
      case 'duration-desc':
        sorted.sort((a, b) => b.hours - a.hours);
        break;
      default:
        sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return sorted;
  }, [catalogCourses, selectedCategory, difficulty, searchQuery, sortBy]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      difficulty !== 'All' ||
      selectedCategory !== 'All' ||
      sortBy !== 'featured'
  );

  const resetFilters = () => {
    setSearchQuery('');
    setDifficulty('All');
    setSortBy('featured');
    setSelectedCategory('All');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="page-shell">
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">
            <span className="dot" /> Animation Course Catalog
          </span>
          <h1>
            Explore <span className="text-gradient">Creative Tracks</span>
          </h1>
          <p className="section-subtitle">
            Browse {catalogCourses.length} studio-crafted courses spanning 2D animation, 3D modeling,
            motion graphics, character rigging, UI motion, VFX, Blender, and After Effects.
          </p>
          {catalogError && (
            <div className="form-alert error" role="status" style={{ marginTop: 16, maxWidth: 680 }}>
              {catalogError}
            </div>
          )}
          {catalogLoading && (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 8 }}>
              Syncing latest published courses...
            </p>
          )}
        </div>
      </section>

      <section style={{ paddingBottom: 88 }}>
        <div className="container">
          <div className="filter-bar">
            <div className="search-controls">
              <div className="search-box">
                <FiSearch className="search-icon" />
                <input
                  type="text"
                  placeholder="Search courses, instructors, or skills (e.g., Blender, VFX, rigging)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search animation courses"
                />
                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    className="search-clear-btn"
                    onClick={() => setSearchQuery('')}
                  >
                    <FiX />
                  </button>
                )}
              </div>

              <div className="filter-select-group">
                <select
                  className="filter-select"
                  value={difficulty}
                  onChange={(e) => handleSelectDifficulty(e.target.value)}
                  aria-label="Filter by difficulty level"
                >
                  <option value="All">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>

                <select
                  className="filter-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort courses"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="rating">Sort: Highest Rated</option>
                  <option value="popular">Sort: Most Popular</option>
                  <option value="duration-asc">Sort: Shortest First</option>
                  <option value="duration-desc">Sort: Longest First</option>
                </select>
              </div>
            </div>

            <div className="category-pills" role="tablist" aria-label="Course Categories">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'All'}
                className={`pill-btn ${selectedCategory === 'All' ? 'active' : ''}`}
                onClick={() => handleSelectCategory('All')}
              >
                All Categories <span className="pill-count">{categoryCounts.All}</span>
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat.name}
                  className={`pill-btn ${selectedCategory === cat.name ? 'active' : ''}`}
                  onClick={() => handleSelectCategory(cat.name)}
                >
                  {cat.name}{' '}
                  <span className="pill-count">{categoryCounts[cat.name] || 0}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="results-summary-bar">
            <div className="results-summary-left">
              <FiSliders style={{ color: 'var(--accent-cyan)' }} />
              <span>
                Showing <strong style={{ color: '#FFFFFF' }}>{filteredCourses.length}</strong>{' '}
                {filteredCourses.length === 1 ? 'course' : 'courses'}
                {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
                {difficulty !== 'All' ? ` · ${difficulty}` : ''}
              </span>
            </div>
            {hasActiveFilters && (
              <button type="button" className="text-link" onClick={resetFilters}>
                Clear all filters
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <div className="active-filters-row" aria-label="Active filters">
              {searchQuery.trim() && (
                <button
                  type="button"
                  className="active-filter-chip"
                  onClick={() => setSearchQuery('')}
                >
                  Search: &ldquo;{searchQuery.trim()}&rdquo; <FiX />
                </button>
              )}
              {selectedCategory !== 'All' && (
                <button
                  type="button"
                  className="active-filter-chip"
                  onClick={() => handleSelectCategory('All')}
                >
                  Category: {selectedCategory} <FiX />
                </button>
              )}
              {difficulty !== 'All' && (
                <button
                  type="button"
                  className="active-filter-chip"
                  onClick={() => handleSelectDifficulty('All')}
                >
                  Level: {difficulty} <FiX />
                </button>
              )}
              {sortBy !== 'featured' && (
                <button
                  type="button"
                  className="active-filter-chip"
                  onClick={() => setSortBy('featured')}
                >
                  Sort: {SORT_LABELS[sortBy]} <FiX />
                </button>
              )}
            </div>
          )}

          {filteredCourses.length > 0 ? (
            <div className="courses-grid">
              {filteredCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          ) : (
            <div className="glass-card empty-state">
              <div className="empty-state-icon">
                <FiCompass />
              </div>
              <h3>No courses match your filters</h3>
              <p style={{ color: 'var(--text-secondary)', maxWidth: 440 }}>
                Try broadening your search keyword, switching difficulty levels, or
                exploring another animation discipline.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                <Button variant="primary" size="sm" onClick={resetFilters}>
                  Clear All Filters
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    handleSelectCategory('Blender Basics');
                    handleSelectDifficulty('All');
                  }}
                >
                  Browse Blender
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
