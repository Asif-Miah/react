export default function About() {
  const skills = ["HTML", "CSS", "JavaScript", "React", "Python"];

  return (
    <section className="card">
      <h1>Hi, I'm Your Name 👋</h1>
      <p className="subtitle">Student / Developer from Bangladesh</p>

      <p>
        Write a short introduction about yourself here. Tell visitors who you
        are, what you do, and what you are learning or building right now.
      </p>

      <h2>Skills</h2>
      <div className="tags">
        {skills.map((s) => (
          <span key={s} className="tag">{s}</span>
        ))}
      </div>

      <h2>Education</h2>
      <p>Your school / college / university name here.</p>
    </section>
  );
}