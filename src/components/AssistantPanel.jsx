import { FiSend } from 'react-icons/fi';

function AssistantPanel({ value, onChange, onSubmit, message }) {
  return (
    <section className="assistant-card">
      <h3>Skye Assistant</h3>
      <form onSubmit={onSubmit} className="assistant-form">
        <input
          className="assistant-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Ask about outfits or plans..."
        />
        <button className="assistant-send" type="submit">
          <FiSend />
        </button>
      </form>
      <div className="assistant-response">{message}</div>
    </section>
  );
}

export default AssistantPanel;
