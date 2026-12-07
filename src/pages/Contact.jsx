import { useState } from "react";

const MY_EMAIL = "youremail@example.com"; // change this

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Message from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name} (${form.email})`);
    window.location.href = `mailto:${MY_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <section>
      <h1>Contact</h1>
      <p className="subtitle">Feel free to reach out.</p>

      <div className="card">
        <p>📧 Email: <a href={`mailto:${MY_EMAIL}`}>{MY_EMAIL}</a></p>
        <p>📍 Bangladesh</p>
        <p>
          🔗 <a href="https://github.com/YOUR-USERNAME" target="_blank" rel="noreferrer">GitHub</a>
        </p>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <h2>Send a message</h2>

        <label>Name</label>
        <input name="name" value={form.name} onChange={handleChange} required />

        <label>Email</label>
        <input type="email" name="email" value={form.email} onChange={handleChange} required />

        <label>Message</label>
        <textarea name="message" rows="5" value={form.message} onChange={handleChange} required />

        <button className="btn" type="submit">Send</button>
      </form>
    </section>
  );
}