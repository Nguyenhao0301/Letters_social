function Poll({ poll, onVote }) {
  const total = poll.options.reduce((sum, o) => sum + o.votes, 0);
  return (
    <div className="poll">
      {poll.options.map((option, i) => {
        const percent = total ? Math.round((option.votes / total) * 100) : 0;
        return (
          <button type="button" key={i} aria-pressed={poll.voted === i} onClick={() => onVote(i)}
            style={{ "--percent": `${percent}%` }}>
            <span>{poll.voted === i ? "✅ " : ""}{option.text}</span>
            <span>{percent}%</span>
          </button>
        );
      })}
      <small>{total} phiếu · bấm lại để bỏ phiếu</small>
    </div>
  );
}

export default Poll;
