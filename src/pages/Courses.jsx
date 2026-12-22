import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiX, FiCompass } from 'react-icons/fi';
import { CATEGORIES, COURSES } from '../data/courses';
import CourseCard from '../components/CourseCard';
import Button from '../components/Button';

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficulty, setDifficulty] = useState('All');

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'All';
    setSelectedCategory(paramCat);
  }, [searchParams]);

  const handleSelectCategory = (catName) => {
    setSelectedCategory(catName);
    if (catName === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: catName }, { replace: true });
    }
  };

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return COURSES.filter((course) => {
      const matchCat =
        selectedCategory === 'All' || course.category === selectedCategory;
      const matchLevel = difficulty === 'All' || course.level === difficulty;
      const matchSearch =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.instructor.toLowerCase().includes(q) ||
        course.shortDesc.toLowerCase().includes(q);
      return matchCat && matchLevel && matchSearch;
    });
  }, [selectedCategory, difficulty, searchQuery]);

  const resetFilters = () => {
    setSearchQuery('');
    setDifficulty('All');
    handleSelectCategory('All');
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
            Browse 8 studio-crafted courses spanning 2D animation, 3D modeling,
            motion graphics, character rigging, UI motion, VFX, Blender, and After Effects.
          </p>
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
                    onClick={() => setSearchQuery('')}
                    style={{
                      position: 'absolute',
                      right: 14,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-secondary)',
                      padding: 4,
                    }}
                  >
                    <FiX />
                  </button>
                )}
              </div>

              <select
                className="filter-select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                aria-label="Filter by difficulty level"
              >
                <option value="All">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="category-pills" role="tablist" aria-label="Course Categories">
              <button
                type="button"
                className={`pill-btn ${selectedCategory === 'All' ? 'active' : ''}`}
                onClick={() => handleSelectCategory('All')}
              >
                All Categories
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`pill-btn ${selectedCategory === cat.name ? 'active' : ''}`}
                  onClick={() => handleSelectCategory(cat.name)}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 22,
              color: 'var(--text-secondary)',
              fontSize: '0.9rem',
            }}
          >
            <span>
              Showing <strong style={{ color: '#FFFFFF' }}>{filteredCourses.length}</strong>{' '}
              {filteredCourses.length === 1 ? 'course' : 'courses'}
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
            </span>
            {(searchQuery || difficulty !== 'All' || selectedCategory !== 'All') && (
              <button type="button" className="text-link" onClick={resetFilters}>
                Reset filters
              </button>
            )}
          </div>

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
              <p style={{ color: 'var(--text-secondary)', maxWidth: 420 }}>
                Try broadening your search keyword or switching to another animation category.
              </p>
              <Button variant="primary" size="sm" onClick={resetFilters}>
                Show All Courses
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
