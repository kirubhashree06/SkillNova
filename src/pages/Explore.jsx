import React, { useEffect, useMemo, useState } from 'react';
import {
  FiHeart,
  FiEye,
  FiSearch,
  FiX,
  FiArrowUpRight,
  FiClock,
} from 'react-icons/fi';
import { PROJECTS } from '../data/projects';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';

const TIERS = ['All', 'Featured', 'Trending', 'Beginner', 'Advanced'];

export default function Explore() {
  const { addToast } = useAuth();
  const [activeTier, setActiveTier] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [likedIds, setLikedIds] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    if (!selectedProject) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedProject]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PROJECTS.filter((proj) => {
      const matchTier =
        activeTier === 'All' ||
        proj.tier === activeTier ||
        proj.difficulty === activeTier;
      const matchQuery =
        !q ||
        proj.title.toLowerCase().includes(q) ||
        proj.creator.toLowerCase().includes(q) ||
        proj.category.toLowerCase().includes(q) ||
        proj.tools.some((t) => t.toLowerCase().includes(q));
      return matchTier && matchQuery;
    });
  }, [activeTier, searchQuery]);

  const toggleLike = (id) => {
    setLikedIds((prev) => {
      const has = prev.includes(id);
      if (!has) addToast('Added to your inspired projects!', 'success');
      return has ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  return (
    <div className="page-shell">
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">
            <span className="dot" /> Community Inspiration
          </span>
          <h1>
            Explore <span className="text-gradient">Animation Showcase</span>
          </h1>
          <p className="section-subtitle">
            Discover featured reels, trending experiments, beginner studies, and
            advanced VFX breakdowns created inside the SkillNova ecosystem.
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
                  placeholder="Search projects, creators, or tools (Blender, Houdini, Rive)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search animation projects"
                />
              </div>
            </div>

            <div className="category-pills" role="tablist" aria-label="Project categories">
              {TIERS.map((tier) => (
                <button
                  key={tier}
                  type="button"
                  role="tab"
                  aria-selected={activeTier === tier}
                  className={`pill-btn ${activeTier === tier ? 'active' : ''}`}
                  onClick={() => setActiveTier(tier)}
                >
                  {tier === 'All' ? 'All Projects' : `${tier} Projects`}
                </button>
              ))}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="glass-card empty-state">
              <h3>No showcase projects match your search</h3>
              <p style={{ color: 'var(--text-secondary)', maxWidth: 420 }}>
                Try clearing your keyword or choosing another filter tier.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setActiveTier('All');
                }}
              >
                Reset Showcase Filters
              </Button>
            </div>
          ) : (
            <div className="projects-grid">
            {filteredProjects.map((project) => {
              const isLiked = likedIds.includes(project.id);
              return (
                <article key={project.id} className="glass-card interactive project-card">
                  <div className="project-thumb-wrap">
                    <img src={project.image} alt={project.title} loading="lazy" />
                    <div className="course-thumb-overlay">
                      <div className="course-thumb-top">
                        <span
                          className={`badge ${
                            project.tier === 'Featured'
                              ? 'badge-purple'
                              : project.tier === 'Trending'
                              ? 'badge-cyan'
                              : 'badge-lime'
                          }`}
                        >
                          {project.tier}
                        </span>
                        <span className="badge badge-dark mono">
                          <FiClock /> {project.duration}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="project-body">
                    <span className="course-category-label">{project.category}</span>
                    <h3 style={{ fontSize: '1.12rem' }}>{project.title}</h3>
                    <div className="course-instructor">
                      <span className="instructor-dot">{project.creatorInitials}</span>
                      <span>{project.creator}</span>
                    </div>

                    <div className="project-stats" style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border-subtle)', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', gap: 14 }}>
                        <button
                          type="button"
                          onClick={() => toggleLike(project.id)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            color: isLiked ? '#F472B6' : 'var(--text-secondary)',
                            fontWeight: isLiked ? 600 : 400,
                          }}
                          aria-label={isLiked ? 'Unlike project' : 'Like project'}
                          aria-pressed={isLiked}
                        >
                          <FiHeart style={isLiked ? { fill: '#F472B6' } : undefined} />
                          {project.likes + (isLiked ? 1 : 0)}
                        </button>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <FiEye /> {project.views}
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedProject(project)}
                      >
                        Explore <FiArrowUpRight />
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
            </div>
          )}
        </div>
      </section>

      {/* PROJECT PREVIEW MODAL */}
      {selectedProject && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedProject.title}
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              aria-label="Close modal"
              onClick={() => setSelectedProject(null)}
            >
              <FiX />
            </button>
            <img
              src={selectedProject.image}
              alt={selectedProject.title}
              style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover' }}
            />
            <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="badge badge-purple">{selectedProject.tier}</span>
                <span className="badge badge-cyan">{selectedProject.category}</span>
                <span className="badge badge-lime">{selectedProject.difficulty}</span>
              </div>
              <h2 style={{ fontSize: '1.75rem' }}>{selectedProject.title}</h2>
              <p style={{ color: '#D1D5DB', lineHeight: 1.7 }}>
                {selectedProject.description}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {selectedProject.tools.map((tool) => (
                  <span key={tool} className="badge badge-dark">
                    {tool}
                  </span>
                ))}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: 16,
                  borderTop: '1px solid var(--border-subtle)',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div className="course-instructor">
                  <span className="instructor-dot">{selectedProject.creatorInitials}</span>
                  <div>
                    <div style={{ color: '#FFFFFF', fontWeight: 600 }}>
                      {selectedProject.creator}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {selectedProject.views} views · {selectedProject.duration} runtime
                    </div>
                  </div>
                </div>
                <Button
                  variant="primary"
                  to={`/courses?category=${encodeURIComponent(selectedProject.category)}`}
                  onClick={() => setSelectedProject(null)}
                >
                  Learn {selectedProject.category} <FiArrowUpRight />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
