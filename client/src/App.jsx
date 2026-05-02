import { useState } from 'react';

const emptyExperience = { role: '', company: '', location: '', dates: '', details: '' };
const emptyEducation = { school: '', degree: '', dates: '', details: '' };

function App() {
  const [personal, setPersonal] = useState({ name: '', email: '', phone: '', location: '' });
  const [summary, setSummary] = useState('');
  const [skills, setSkills] = useState(['']);
  const [experience, setExperience] = useState([emptyExperience]);
  const [education, setEducation] = useState([emptyEducation]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const updateArray = (setState, index, field, value) => {
    setState((current) => current.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)));
  };

  const addItem = (setState, emptyItem) => {
    setState((current) => [...current, emptyItem]);
  };

  const removeItem = (setState, index) => {
    setState((current) => current.filter((_, idx) => idx !== index));
  };

  const updateSkill = (index, value) => {
    setSkills((current) => current.map((skill, idx) => (idx === index ? value : skill)));
  };

  const addSkill = () => setSkills((current) => [...current, '']);
  const removeSkill = (index) => setSkills((current) => current.filter((_, idx) => idx !== index));

  const handleExport = async () => {
    setSaving(true);
    setMessage('');

    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personal, summary, skills, experience, education })
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const href = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = href;
      link.download = 'resume.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(href);
      setMessage('PDF generated successfully.');
    } catch (error) {
      setMessage('Unable to generate PDF. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="hero-panel">
        <div>
          <p className="eyebrow">Intern Resume Builder</p>
          <h1>Create professional resumes in minutes</h1>
          <p>Customize your experience, skills, education, and export a polished PDF with one click.</p>
        </div>
        <button className="primary-button" onClick={handleExport} disabled={saving}>
          {saving ? 'Generating PDF...' : 'Export Resume PDF'}
        </button>
      </header>

      <main className="layout-grid">
        <section className="panel">
          <h2>Resume Details</h2>

          <div className="form-group">
            <label>Name</label>
            <input value={personal.name} onChange={(e) => setPersonal({ ...personal, name: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Email</label>
              <input value={personal.email} onChange={(e) => setPersonal({ ...personal, email: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input value={personal.phone} onChange={(e) => setPersonal({ ...personal, phone: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Location</label>
            <input value={personal.location} onChange={(e) => setPersonal({ ...personal, location: e.target.value })} />
          </div>

          <div className="form-group">
            <label>Professional Summary</label>
            <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={4} />
          </div>

          <div className="section-block">
            <div className="section-header">
              <h3>Skills</h3>
              <button className="secondary-button" onClick={addSkill}>Add Skill</button>
            </div>
            {skills.map((skill, index) => (
              <div key={index} className="form-row align-center gap-small">
                <input value={skill} onChange={(e) => updateSkill(index, e.target.value)} placeholder="Skill" />
                <button className="icon-button" type="button" onClick={() => removeSkill(index)}>
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="section-block">
            <div className="section-header">
              <h3>Experience</h3>
              <button className="secondary-button" onClick={() => addItem(setExperience, emptyExperience)}>Add Role</button>
            </div>
            {experience.map((item, index) => (
              <div key={index} className="card-item">
                <div className="form-row gap-small">
                  <input placeholder="Role" value={item.role} onChange={(e) => updateArray(setExperience, index, 'role', e.target.value)} />
                  <input placeholder="Company" value={item.company} onChange={(e) => updateArray(setExperience, index, 'company', e.target.value)} />
                </div>
                <div className="form-row gap-small">
                  <input placeholder="Location" value={item.location} onChange={(e) => updateArray(setExperience, index, 'location', e.target.value)} />
                  <input placeholder="Dates" value={item.dates} onChange={(e) => updateArray(setExperience, index, 'dates', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Details</label>
                  <textarea value={item.details} onChange={(e) => updateArray(setExperience, index, 'details', e.target.value)} rows={3} />
                </div>
                <button className="icon-button" type="button" onClick={() => removeItem(setExperience, index)}>
                  Remove Role
                </button>
              </div>
            ))}
          </div>

          <div className="section-block">
            <div className="section-header">
              <h3>Education</h3>
              <button className="secondary-button" onClick={() => addItem(setEducation, emptyEducation)}>Add School</button>
            </div>
            {education.map((item, index) => (
              <div key={index} className="card-item">
                <div className="form-row gap-small">
                  <input placeholder="School" value={item.school} onChange={(e) => updateArray(setEducation, index, 'school', e.target.value)} />
                  <input placeholder="Degree" value={item.degree} onChange={(e) => updateArray(setEducation, index, 'degree', e.target.value)} />
                </div>
                <div className="form-row gap-small">
                  <input placeholder="Dates" value={item.dates} onChange={(e) => updateArray(setEducation, index, 'dates', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <textarea value={item.details} onChange={(e) => updateArray(setEducation, index, 'details', e.target.value)} rows={3} />
                </div>
                <button className="icon-button" type="button" onClick={() => removeItem(setEducation, index)}>
                  Remove School
                </button>
              </div>
            ))}
          </div>

          {message && <div className="notice">{message}</div>}
        </section>

        <aside className="preview-panel">
          <h2>Resume Preview</h2>
          <div className="preview-card">
            <div className="preview-header">
              <h3>{personal.name || 'Your Name'}</h3>
              <p>{personal.email} • {personal.phone} • {personal.location}</p>
            </div>
            {summary && (
              <>
                <h4>Profile</h4>
                <p>{summary}</p>
              </>
            )}
            {experience.some((item) => item.role || item.company) && (
              <>
                <h4>Experience</h4>
                {experience.map((item, index) => (
                  <div key={index} className="preview-block">
                    <strong>{item.role || 'Role'} — {item.company || 'Company'}</strong>
                    <span>{item.dates}</span>
                    <p>{item.details}</p>
                  </div>
                ))}
              </>
            )}
            {education.some((item) => item.school || item.degree) && (
              <>
                <h4>Education</h4>
                {education.map((item, index) => (
                  <div key={index} className="preview-block">
                    <strong>{item.school || 'School'} — {item.degree || 'Degree'}</strong>
                    <span>{item.dates}</span>
                    <p>{item.details}</p>
                  </div>
                ))}
              </>
            )}
            {skills.some(Boolean) && (
              <>
                <h4>Skills</h4>
                <p>{skills.filter(Boolean).join(', ')}</p>
              </>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

export default App;
