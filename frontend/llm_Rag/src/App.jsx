import React, { useState, useRef, useEffect } from 'react'
import './App.css'

function App() {
  const [data, setData] = useState("");
  const [isLoading,setLoading]=useState(false)
  const [pair, setPair] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [pair]);

  const handlerSubmit = async (e) => {
    e.preventDefault();
    setLoading(true)
    try {
      const response = await fetch("http://127.0.0.1:5000/api/ask",
      
        {
          method: "POST",
          headers: {
            'Content-Type': "application/json",
          },
          body: JSON.stringify({ question: data })
         
        }
      );

      const answer = await response.json();
      console.log(answer)
      setData("")
      setPair(prevItems => [...prevItems, answer])
      console.log("The pair value is ",pair)

    } catch (error) {
      console.log("Error:", error);
    }finally{
      setLoading(false)
    }
  }

  return (
    <div className="app-wrapper">

      <nav className="navbar navbar-glass sticky-top">
        <div className="container-xl">
          <a className="navbar-brand d-flex align-items-center gap-2" href="#">
            <span className="brand-icon">✦</span>
            <span className="brand-name">HelpDesk Pro</span>
          </a>
          <span className="navbar-badge">AI Powered</span>
        </div>
      </nav>

  
      <main className="chat-main">
        <div className="chat-container container-xl">
          {pair.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">✦</div>
              <h2 className="empty-title">How can I help you today?</h2>
              <p className="empty-subtitle">Ask me anything — I'm here to assist.</p>
            </div>
          )}

          {/* Messages */}
          <div className="messages-wrapper">
            {pair.map((item, index) => (
              <React.Fragment key={index}>

                {/* User bubble */}
                <div className="message-row message-row--user">
                  <div className="bubble bubble--user">
                    <p className="bubble-text">{item.question}</p>
                  </div>
                  <div className="avatar avatar--user">You</div>
                </div>
                <div className="message-row message-row--ai">
                  <div className="avatar avatar--ai">✦</div>
                  <div className="bubble bubble--ai">
                    <p className="bubble-text">{item.answer}</p>
                  </div>
                </div>

              </React.Fragment>
            ))}
                                        {isLoading && (
  <div className="message-row message-row--ai">
    <div className="avatar avatar--ai">✦</div>
    <div className="bubble bubble--ai bubble--loading">
      <div className="typing-indicator">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  </div>
)}
            <div ref={messagesEndRef} />
          </div>
        </div>
      </main>

      {/* ── Input Bar ── */}
      <footer className="input-footer">
        <div className="container-xl">
          <form className="input-form" onSubmit={handlerSubmit}>
            <div className="input-glass">
              <input
                type="text"
                value={data}
                className="chat-input"
                onChange={(e) => { setData(e.target.value); }}
                placeholder="Ask anything…"
                autoComplete="off"
              />
              <button type="submit" className="send-btn" disabled={!data.trim()}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
            <p className="input-hint">HelpDesk Pro may produce inaccurate information.</p>
          </form>
        </div>
      </footer>

    </div>
  )
}

export default App