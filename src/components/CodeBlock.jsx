import hljs from "highlight.js/lib/common";
import "highlight.js/styles/github-dark.css";

function CodeBlock({ code }) {
  // highlight.js tự mã hóa ký tự HTML nên chèn kết quả vào trang là an toàn
  const html = hljs.highlightAuto(code).value;
  return (
    <pre className="code-block">
      <code className="hljs" dangerouslySetInnerHTML={{ __html: html }} />
    </pre>
  );
}

export default CodeBlock;
