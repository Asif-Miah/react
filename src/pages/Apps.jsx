
import { useNavigate } from "react-router-dom";

export default function Apps() {
  const navigate = useNavigate();

  const handleAppChange = (e) => {
    const path = e.target.value;

    if (path) {
      navigate(path);
    }
  };

  return (
    <section>
      <h1>Necessary Apps</h1>

      <p className="subtitle">
        Handy tools you can use anytime.
      </p>

      <div className="card">
        <h2>Select an Application</h2>

        <p className="description">
          Choose an application from the dropdown menu below.
        </p>

        <div className="apps-dropdown">
          <label htmlFor="necessaryApps">
            Available Applications
          </label>

          <select
            id="necessaryApps"
            defaultValue=""
            onChange={handleAppChange}
          >
            <option value="" disabled>
              Select an application
            </option>

            <option value="/apps/bmi">
              BMI Calculator
            </option>

            <option value="/apps/age">
              Age Calculator
            </option>
          </select>
        </div>
      </div>
    </section>
  );
}
