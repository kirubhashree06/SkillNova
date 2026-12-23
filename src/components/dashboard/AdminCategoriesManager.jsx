import React, { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiAlertCircle, FiCheckCircle, FiTag } from 'react-icons/fi';
import { adminService } from '../../services/adminService';
import Button from '../Button';

const EMPTY_FORM = { name: '', description: '', accentColor: '#8B5CF6' };

export default function AdminCategoriesManager() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await adminService.listCategories();
        if (active) setCategories(Array.isArray(list) ? list : []);
      } catch (err) {
        if (active) setError(err?.message || 'Unable to load categories.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!form.name.trim()) {
      setError('Category name is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        accentColor: form.accentColor || '#8B5CF6',
      };
      if (editingId) {
        const updated = await adminService.updateCategory(editingId, payload);
        setCategories((prev) => prev.map((c) => (c.id === editingId ? updated : c)));
        setMessage('Category updated.');
      } else {
        const created = await adminService.createCategory(payload);
        setCategories((prev) => [...prev, created]);
        setMessage('Category created.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (err) {
      setError(err?.message || 'Unable to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    setMessage('');
    try {
      await adminService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setMessage('Category deleted.');
    } catch (err) {
      setError(err?.message || 'Cannot delete category.');
    }
  };

  if (loading) {
    return (
      <div className="sn-panel" role="status">
        <p style={{ color: 'var(--text-secondary)' }}>Loading categories...</p>
      </div>
    );
  }

  return (
    <section className="sn-panel">
      <div className="sn-page-head" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.25rem' }}>Category Management</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Organize animation learning tracks across the SkillNova catalog.
          </p>
        </div>
      </div>

      {error && (
        <div className="form-alert error" role="alert" style={{ marginBottom: 12 }}>
          <FiAlertCircle style={{ flexShrink: 0 }} /> <span>{error}</span>
        </div>
      )}
      {message && (
        <div className="form-alert success" role="status" style={{ marginBottom: 12 }}>
          <FiCheckCircle style={{ flexShrink: 0 }} /> <span>{message}</span>
        </div>
      )}

      <form className="glass-card form-stack" style={{ padding: 16, marginBottom: 18 }} onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10 }}>
          <input
            className="form-input"
            placeholder="Category name *"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <input
            type="color"
            aria-label="Category accent color"
            value={form.accentColor}
            onChange={(e) => setForm((p) => ({ ...p, accentColor: e.target.value }))}
            style={{ width: 48, height: 42, borderRadius: 8, background: 'transparent', border: '1px solid var(--border-subtle)' }}
          />
        </div>
        <input
          className="form-input"
          placeholder="Short description"
          value={form.description}
          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
        />
        <div style={{ display: 'flex', gap: 10 }}>
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            <FiPlus /> {saving ? 'Saving...' : editingId ? 'Update Category' : 'Add Category'}
          </Button>
          {editingId && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
              }}
            >
              Cancel
            </Button>
          )}
        </div>
      </form>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
        {categories.map((cat) => (
          <article key={cat.id} className="glass-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
                <FiTag style={{ color: cat.accentColor || '#8B5CF6' }} /> {cat.name}
              </span>
              <span className="badge badge-cyan">{cat.courseCount ?? 0} courses</span>
            </div>
            {cat.description && (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.84rem', margin: 0 }}>{cat.description}</p>
            )}
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditingId(cat.id);
                  setForm({ name: cat.name || '', description: cat.description || '', accentColor: cat.accentColor || '#8B5CF6' });
                }}
                aria-label={`Edit ${cat.name}`}
              >
                <FiEdit2 />
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleDelete(cat.id)}
                aria-label={`Delete ${cat.name}`}
              >
                <FiTrash2 />
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
